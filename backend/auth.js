import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { ObjectId } from "mongodb";
import { getDb } from "./db.js";
import { logAudit } from "./audit.js";

const router = Router();

const MAX_FAILED_ATTEMPTS = 5; // lock the account after this many wrong passwords
const LOCK_MINUTES = 15;
const TOKEN_DAYS = 7;
const BCRYPT_ROUNDS = 12;

// Compared against when an email doesn't exist, so the response time
// doesn't reveal whether an account is registered.
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", BCRYPT_ROUNDS);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

// Lets async route handlers pass errors to Express
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

const users = () => getDb().collection("users");

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

// Returns "+639XXXXXXXXX" style numbers, null if empty, undefined if invalid.
function normalizePhone(value) {
  if (!value) return null;
  let p = String(value).replace(/[\s()-]/g, "");
  if (/^09\d{9}$/.test(p)) p = "+63" + p.slice(1);
  else if (/^639\d{9}$/.test(p)) p = "+" + p;
  return /^\+[1-9]\d{7,14}$/.test(p) ? p : undefined;
}

function cookieOptions() {
  return {
    httpOnly: true, // JavaScript in the browser can't read it
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };
}

function publicUser(u) {
  return {
    id: u._id,
    name: u.name,
    email: u.email,
    phone: u.phone ?? null,
    email_verified: !!u.email_verified,
    phone_verified: !!u.phone_verified,
    created_at: u.created_at,
  };
}

// ------------------------------------------------------------ middleware
export function requireAuth(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ error: "Not logged in." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: "Session expired. Please log in again." });
  }
}

// -------------------------------------------------------------- register
router.post(
  "/register",
  authLimiter,
  wrap(async (req, res) => {
    const { name, email, phone, password } = req.body ?? {};

    const cleanName = String(name || "").trim();
    const cleanEmail = normalizeEmail(email);
    const cleanPhone = normalizePhone(phone);

    if (!cleanName) return res.status(400).json({ error: "Name is required." });
    if (!EMAIL_RE.test(cleanEmail))
      return res.status(400).json({ error: "A valid email is required." });
    if (cleanPhone === undefined)
      return res.status(400).json({ error: "Invalid phone number." });
    if (typeof password !== "string" || password.length < 8 || password.length > 72)
      return res
        .status(400)
        .json({ error: "Password must be 8 to 72 characters." });

    const now = new Date();
    const doc = {
      name: cleanName,
      email: cleanEmail,
      password_hash: await bcrypt.hash(password, BCRYPT_ROUNDS),
      email_verified: false,
      phone_verified: false,
      status: "active",
      failed_attempts: 0,
      last_failed_at: null,
      lock_until: null,
      last_login_at: null,
      created_at: now,
      updated_at: now,
    };
    if (cleanPhone) doc.phone = cleanPhone; // only store when provided

    let result;
    try {
      result = await users().insertOne(doc);
    } catch (err) {
      if (err.code === 11000) {
        return res
          .status(409)
          .json({ error: "Email or phone number is already registered." });
      }
      throw err;
    }

    await logAudit(req, {
      actorType: "user",
      actorId: result.insertedId,
      email: cleanEmail,
      action: "register",
    });

    res.status(201).json({
      message: "Account created. You can log in now.",
      user: publicUser({ ...doc, _id: result.insertedId }),
    });
  })
);

// ----------------------------------------------------------------- login
router.post(
  "/login",
  authLimiter,
  wrap(async (req, res) => {
    const { email, password } = req.body ?? {};
    const cleanEmail = normalizeEmail(email);

    if (!cleanEmail || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await users().findOne({ email: cleanEmail });

    // Unknown email: same generic error as a wrong password
    if (!user) {
      await bcrypt.compare(password, DUMMY_HASH);
      await logAudit(req, {
        actorType: "anonymous",
        email: cleanEmail,
        action: "login_failed",
        details: { reason: "unknown_email" },
      });
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const now = new Date();

    // Locked out?
    if (user.lock_until && user.lock_until > now) {
      const minutes = Math.ceil((user.lock_until - now) / 60000);
      await logAudit(req, {
        actorType: "user",
        actorId: user._id,
        email: cleanEmail,
        action: "login_blocked",
        details: { reason: "account_locked" },
      });
      return res.status(423).json({
        error: `Account is locked. Try again in ${minutes} minute(s).`,
      });
    }

    if (user.status && user.status !== "active") {
      return res.status(403).json({ error: "This account is not active." });
    }

    const passwordOk = await bcrypt.compare(password, user.password_hash);

    if (!passwordOk) {
      const updated = await users().findOneAndUpdate(
        { _id: user._id },
        {
          $inc: { failed_attempts: 1 },
          $set: { last_failed_at: now, updated_at: now },
        },
        { returnDocument: "after" }
      );
      const attempts = updated?.failed_attempts ?? 1;

      let locked = false;
      if (attempts >= MAX_FAILED_ATTEMPTS) {
        locked = true;
        await users().updateOne(
          { _id: user._id },
          {
            $set: {
              lock_until: new Date(now.getTime() + LOCK_MINUTES * 60000),
              failed_attempts: 0,
              updated_at: now,
            },
          }
        );
      }

      await logAudit(req, {
        actorType: "user",
        actorId: user._id,
        email: cleanEmail,
        action: "login_failed",
        details: { reason: "wrong_password", attempts, locked },
      });

      if (locked) {
        return res.status(423).json({
          error: `Too many failed attempts. Account locked for ${LOCK_MINUTES} minutes.`,
        });
      }
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Success: clear the failure counters
    await users().updateOne(
      { _id: user._id },
      {
        $set: {
          failed_attempts: 0,
          last_failed_at: null,
          lock_until: null,
          last_login_at: now,
          updated_at: now,
        },
      }
    );

    await logAudit(req, {
      actorType: "user",
      actorId: user._id,
      email: cleanEmail,
      action: "login_success",
    });

    const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: `${TOKEN_DAYS}d`,
    });
    res.cookie("token", token, {
      ...cookieOptions(),
      maxAge: TOKEN_DAYS * 24 * 60 * 60 * 1000,
    });

    res.json({ message: "Logged in.", user: publicUser(user) });
  })
);

// ---------------------------------------------------------------- logout
router.post("/logout", (req, res) => {
  res.clearCookie("token", cookieOptions());
  res.json({ message: "Logged out." });
});

// -------------------------------------------------- current user (example)
router.get(
  "/me",
  requireAuth,
  wrap(async (req, res) => {
    const user = await users().findOne({ _id: new ObjectId(req.userId) });
    if (!user || (user.status && user.status !== "active")) {
      return res.status(401).json({ error: "Not logged in." });
    }
    res.json({ user: publicUser(user) });
  })
);

export default router;
