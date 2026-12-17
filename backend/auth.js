import { Router } from "express";
import {
  createHmac,
  randomBytes,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { ObjectId } from "mongodb";
import { getDb } from "./db.js";
import { logAudit } from "./audit.js";
import {
  assertOtpDeliveryConfigured,
  sendOtpNotification,
} from "./sms_email_notif_api.js";

const router = Router();

const MAX_FAILED_ATTEMPTS = 5; // lock the account after this many wrong passwords
const LOCK_MINUTES = 15;
const TOKEN_DAYS = 7;
const TOKEN_ISSUER = "the-baguio-guide";
const TOKEN_AUDIENCE = "the-baguio-guide-web";
const BCRYPT_ROUNDS = 12;
const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_BYTES = 72;
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_DELAY_MS = 60 * 1000;
const OTP_WINDOW_MS = 60 * 60 * 1000;
const OTP_MAX_SENDS_PER_WINDOW = 5;
const EMAIL_MIN_LENGTH = 6;
const PASSWORD_RESET_REQUEST_MESSAGE =
  "If an account has a verified contact for this option, a code will be sent if the request can be processed. Codes expire in 5 minutes.";
const LOGIN_FAILURE_MESSAGE =
  "Invalid email or password. Repeated failed sign-ins can temporarily lock access for 15 minutes. If you've already tried several times, wait before trying again.";
const SMS_LOGIN_FAILURE_MESSAGE =
  "Invalid phone, password, or verification code. Repeated failed sign-ins can temporarily lock access for 15 minutes. If you've already tried several times, wait before trying again.";

// Compared against when an email doesn't exist, so the response time
// doesn't reveal whether an account is registered.
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", BCRYPT_ROUNDS);

const EMAIL_RE =
  /^[A-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?$/i;
const NAME_RE = /^[\p{L}\p{M} .]+$/u;
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    const resetTime = req.rateLimit?.resetTime;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil(
        ((resetTime instanceof Date ? resetTime.getTime() : Date.now() + options.windowMs) -
          Date.now()) /
          1000,
      ),
    );
    const retryAfterMinutes = Math.ceil(retryAfterSeconds / 60);
    res.set("Retry-After", String(retryAfterSeconds));
    res.status(options.statusCode).json({
      error: `Too many login attempts. Please try again in about ${retryAfterMinutes} minute${retryAfterMinutes === 1 ? "" : "s"}.`,
    });
  },
});

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many OTP requests. Please try again later." },
});

// Lets async route handlers pass errors to Express
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

const users = () => getDb().collection("users");
const verifications = () => getDb().collection("otp_verifications");
const sessions = () => getDb().collection("auth_sessions");

function hasOnlyFields(value, allowedFields) {
  return Object.keys(value).every((key) => allowedFields.includes(key));
}

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function otpDeliveryErrorMessage(error) {
  const providerStatus = /^SMS provider returned HTTP (\d{3})\.$/.exec(
    error?.message || "",
  );
  if (providerStatus) {
    const status = Number(providerStatus[1]);
    if (status === 400 || status === 422)
      return "The notification provider rejected the recipient or message. Check the destination and provider API requirements.";
    if (status === 401 || status === 403)
      return "The notification provider rejected the API key. Check SMS_API_KEY in backend/.env.";
    if (status === 404)
      return "The notification provider endpoint was not found. Check SMS_API_URL in backend/.env.";
    if (status === 429)
      return "The notification provider rate limit or quota was reached. Check your provider account.";
    if (status >= 500)
      return "The notification provider is temporarily unavailable. Try again later.";
    return `The notification provider rejected the request (HTTP ${status}).`;
  }

  if (error?.name === "TimeoutError")
    return "The notification provider timed out. Check the backend network and try again.";
  if (error?.name === "TypeError")
    return "The backend could not connect to the notification provider. Check SMS_API_URL and the backend network.";
  return "OTP delivery failed. Check the backend logs for details.";
}

// Returns "+639XXXXXXXXX" style numbers, null if empty, undefined if invalid.
function normalizePhone(value) {
  if (value == null || value === "") return null;
  if (typeof value !== "string") return undefined;
  if (/^9\d{9}$/.test(value)) return `+63${value}`;
  if (/^09\d{9}$/.test(value)) return `+63${value.slice(1)}`;
  return undefined;
}

export async function initializeAuthIndexes() {
  await verifications().createIndex(
    { expires_at: 1 },
    { expireAfterSeconds: 0 },
  );
  await sessions().createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
}

function verificationKey(purpose, channel, destination) {
  return `${purpose}:${channel}:${destination}`;
}

function hashOtp(key, code) {
  const secret = process.env.OTP_SECRET || process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured.");
  return createHmac("sha256", secret).update(`${key}:${code}`).digest("hex");
}

async function issueOtp({ purpose, channel, destination }) {
  const now = new Date();
  const key = verificationKey(purpose, channel, destination);
  const existing = await verifications().findOne({ _id: key });

  if (
    existing?.last_sent_at &&
    now.getTime() - existing.last_sent_at.getTime() < OTP_RESEND_DELAY_MS
  )
    return "cooldown";

  const withinWindow =
    existing?.window_started_at &&
    now.getTime() - existing.window_started_at.getTime() < OTP_WINDOW_MS;
  if (withinWindow && existing.send_count >= OTP_MAX_SENDS_PER_WINDOW)
    return "limit";

  const code = String(randomInt(100000, 1000000));
  const otpHash = hashOtp(key, code);
  const record = {
    _id: key,
    purpose,
    channel,
    destination,
    otp_hash: otpHash,
    attempts: 0,
    send_count: withinWindow ? existing.send_count + 1 : 1,
    window_started_at: withinWindow ? existing.window_started_at : now,
    last_sent_at: now,
    code_expires_at: new Date(now.getTime() + OTP_TTL_MS),
    expires_at: new Date(now.getTime() + OTP_WINDOW_MS),
  };

  await verifications().replaceOne({ _id: key }, record, { upsert: true });
  try {
    await sendOtpNotification({ channel, destination, code });
  } catch (error) {
    await verifications().deleteOne({ _id: key, otp_hash: otpHash });
    throw error;
  }
  return "sent";
}

async function consumeOtp({ purpose, channel, destination, code }) {
  const key = verificationKey(purpose, channel, destination);
  const now = new Date();
  const record = await verifications().findOne({
    _id: key,
    code_expires_at: { $gt: now },
  });
  if (
    !record ||
    typeof record.otp_hash !== "string" ||
    record.attempts >= OTP_MAX_ATTEMPTS
  )
    return false;

  const expectedHash = Buffer.from(hashOtp(key, code), "hex");
  const storedHash = Buffer.from(record.otp_hash, "hex");
  if (
    expectedHash.length !== storedHash.length ||
    !timingSafeEqual(expectedHash, storedHash)
  ) {
    const updated = await verifications().updateOne(
      { _id: key, otp_hash: record.otp_hash, attempts: record.attempts },
      { $inc: { attempts: 1 } },
    );
    if (updated.modifiedCount && record.attempts + 1 >= OTP_MAX_ATTEMPTS)
      await verifications().updateOne(
        { _id: key, otp_hash: record.otp_hash },
        { $set: { otp_hash: null, code_expires_at: now } },
      );
    return false;
  }

  const consumed = await verifications().updateOne(
    {
      _id: key,
      otp_hash: record.otp_hash,
      code_expires_at: { $gt: now },
    },
    { $set: { otp_hash: null, code_expires_at: now } },
  );
  return consumed.modifiedCount === 1;
}

function cookieOptions() {
  return {
    httpOnly: true, // JavaScript in the browser can't read it
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };
}

function csrfTokenSignature(value) {
  return createHmac("sha256", process.env.JWT_SECRET)
    .update(value)
    .digest("hex");
}

function isValidCsrfToken(token) {
  if (typeof token !== "string") return false;
  const [nonce, signature, extra] = token.split(".");
  if (!nonce || !signature || extra !== undefined) return false;
  const expected = Buffer.from(csrfTokenSignature(nonce));
  const supplied = Buffer.from(signature);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

function csrfProtection(req, res, next) {
  const cookieToken = req.cookies?.csrf_token;
  const headerToken = req.get("x-csrf-token");
  if (
    !isValidCsrfToken(cookieToken) ||
    typeof headerToken !== "string" ||
    cookieToken.length !== headerToken.length ||
    !timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken))
  )
    return res.status(403).json({ error: "Invalid request token. Refresh and try again." });
  next();
}

router.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  csrfProtection(req, res, next);
});

export async function setLoginCookie(res, user) {
  const sessionId = randomUUID();
  const expiresAt = new Date(Date.now() + TOKEN_DAYS * 24 * 60 * 60 * 1000);
  await sessions().insertOne({
    _id: sessionId,
    user_id: user._id,
    expires_at: expiresAt,
    created_at: new Date(),
  });
  const token = jwt.sign(
    { sub: user._id.toString(), jti: sessionId },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: `${TOKEN_DAYS}d`,
      issuer: TOKEN_ISSUER,
      audience: TOKEN_AUDIENCE,
    },
  );
  res.cookie("token", token, {
    ...cookieOptions(),
    maxAge: TOKEN_DAYS * 24 * 60 * 60 * 1000,
  });
}

function createMfaChallenge(user) {
  return jwt.sign(
    { sub: user._id.toString(), purpose: "mfa" },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "5m",
      issuer: TOKEN_ISSUER,
      audience: `${TOKEN_AUDIENCE}-mfa`,
    },
  );
}

export async function beginSmsMfaLogin(user) {
  const result = await issueOtp({
    purpose: "mfa",
    channel: "sms",
    destination: user.phone,
  });
  return result === "limit" ? null : createMfaChallenge(user);
}

export function publicUser(u) {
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

// ----------------------------------------------------------- request an OTP
router.get("/csrf", (req, res) => {
  let token = req.cookies?.csrf_token;
  if (!isValidCsrfToken(token)) {
    const nonce = randomBytes(32).toString("hex");
    token = `${nonce}.${csrfTokenSignature(nonce)}`;
    res.cookie("csrf_token", token, {
      ...cookieOptions(),
      httpOnly: false,
      maxAge: 24 * 60 * 60 * 1000,
    });
  }
  res.set("Cache-Control", "no-store");
  res.json({ csrfToken: token });
});

router.post(
  "/otp/request",
  otpLimiter,
  wrap(async (req, res) => {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      !hasOnlyFields(req.body, ["channel", "purpose", "destination"])
    )
      return res.status(400).json({ error: "Invalid request body." });

    const { channel, purpose, destination: rawDestination } = req.body;
    if (
      !(
        (channel === "email" && purpose === "signup") ||
        (channel === "sms" && purpose === "login")
      )
    )
      return res.status(400).json({ error: "Unsupported OTP request." });
    if (typeof rawDestination !== "string")
      return res.status(400).json({ error: "A destination is required." });

    let destination;
    let eligible;
    if (channel === "email") {
      destination = normalizeEmail(rawDestination);
      if (
        destination.length < EMAIL_MIN_LENGTH ||
        destination.length > 50 ||
        !EMAIL_RE.test(destination)
      )
        return res.status(400).json({ error: "A valid email is required." });
      eligible = !(await users().findOne({ email: destination }));
    } else {
      destination = normalizePhone(rawDestination);
      if (!destination)
        return res.status(400).json({ error: "A valid phone number is required." });
      const user = await users().findOne({ phone: destination });
      eligible = Boolean(
        user &&
          (!user.status || user.status === "active") &&
          (!user.lock_until || user.lock_until <= new Date()),
      );
    }

    try {
      assertOtpDeliveryConfigured(channel);
    } catch (error) {
      console.error("OTP delivery is not configured:", error.message);
      return res.status(503).json({
        error:
          channel === "email"
            ? "Email OTP delivery is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in backend/.env."
            : "SMS OTP delivery is not configured. Set SMS_API_KEY in backend/.env.",
      });
    }

    if (channel === "email" && !eligible)
      return res.status(409).json({ error: "Email is already registered." });
    if (!eligible)
      return res.status(202).json({ message: "If an account exists, an OTP was sent." });

    let result;
    try {
      result = await issueOtp({ purpose, channel, destination });
    } catch (error) {
      console.error("OTP delivery failed:", error.message);
      return res.status(503).json({
        error: otpDeliveryErrorMessage(error),
      });
    }

    if (result === "cooldown")
      return res.status(429).json({
        error: "Please wait one minute before requesting another OTP.",
      });
    if (result === "limit")
      return res.status(429).json({
        error: "OTP request limit reached. Try again in an hour.",
      });

    res.status(202).json({ message: "OTP sent. It expires in 5 minutes." });
  }),
);

router.post(
  "/password-reset/request",
  authLimiter,
  otpLimiter,
  wrap(async (req, res) => {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      !hasOnlyFields(req.body, ["email", "channel"])
    )
      return res.status(400).json({ error: "Invalid request body." });

    const email = normalizeEmail(req.body.email);
    const { channel } = req.body;
    if (
      email.length < EMAIL_MIN_LENGTH ||
      email.length > 50 ||
      !EMAIL_RE.test(email) ||
      !["email", "sms"].includes(channel)
    )
      return res.status(400).json({ error: "Enter a valid email and delivery option." });

    try {
      assertOtpDeliveryConfigured(channel);
    } catch (error) {
      console.error("Password reset OTP delivery is not configured:", error.message);
      return res.status(503).json({
        error:
          channel === "email"
            ? "Email code delivery is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in backend/.env."
            : "SMS code delivery is not configured. Set SMS_API_KEY in backend/.env.",
      });
    }

    const user = await users().findOne({ email });
    const eligible =
      user &&
      (!user.status || user.status === "active") &&
      (channel === "email"
        ? user.email_verified === true
        : user.phone_verified === true && typeof user.phone === "string");
    if (!eligible) return res.status(202).json({ message: PASSWORD_RESET_REQUEST_MESSAGE });

    const destination = channel === "email" ? user.email : user.phone;
    let result;
    try {
      result = await issueOtp({
        purpose: "password_reset",
        channel,
        destination,
      });
    } catch (error) {
      console.error("Password reset OTP delivery failed:", error.message);
      return res.status(202).json({ message: PASSWORD_RESET_REQUEST_MESSAGE });
    }
    if (result === "sent")
      await logAudit(req, {
        actorType: "user",
        actorId: user._id,
        email: user.email,
        action: "password_reset_otp_requested",
        details: { channel },
      });
    res.status(202).json({ message: PASSWORD_RESET_REQUEST_MESSAGE });
  }),
);

router.post(
  "/password-reset/confirm",
  authLimiter,
  otpLimiter,
  wrap(async (req, res) => {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      !hasOnlyFields(req.body, ["email", "channel", "otp", "password"])
    )
      return res.status(400).json({ error: "Invalid request body." });

    const email = normalizeEmail(req.body.email);
    const { channel, otp, password } = req.body;
    if (
      email.length < EMAIL_MIN_LENGTH ||
      email.length > 50 ||
      !EMAIL_RE.test(email) ||
      !["email", "sms"].includes(channel) ||
      typeof otp !== "string" ||
      !/^\d{6}$/.test(otp)
    )
      return res.status(400).json({ error: "Invalid or expired reset code." });
    if (
      typeof password !== "string" ||
      Array.from(password).length < PASSWORD_MIN_LENGTH ||
      Buffer.byteLength(password, "utf8") > PASSWORD_MAX_BYTES
    )
      return res.status(400).json({
        error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters and no more than ${PASSWORD_MAX_BYTES} UTF-8 bytes.`,
      });

    const user = await users().findOne({ email });
    const eligible =
      user &&
      (!user.status || user.status === "active") &&
      (channel === "email"
        ? user.email_verified === true
        : user.phone_verified === true && typeof user.phone === "string");
    const destination = eligible
      ? channel === "email"
        ? user.email
        : user.phone
      : "";
    const validOtp =
      eligible &&
      (await consumeOtp({
        purpose: "password_reset",
        channel,
        destination,
        code: otp,
      }));
    if (!validOtp)
      return res.status(400).json({ error: "Invalid or expired reset code." });

    const now = new Date();
    await users().updateOne(
      { _id: user._id },
      {
        $set: {
          password_hash: await bcrypt.hash(password, BCRYPT_ROUNDS),
          failed_attempts: 0,
          last_failed_at: null,
          lock_until: null,
          updated_at: now,
        },
      },
    );
    await sessions().deleteMany({ user_id: user._id });
    await logAudit(req, {
      actorType: "user",
      actorId: user._id,
      email: user.email,
      action: "password_reset",
      details: { channel },
    });

    res.json({ message: "Password reset. You can now log in with your new password." });
  }),
);

// ------------------------------------------------------------ middleware
export async function requireAuth(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ error: "Not logged in." });
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: TOKEN_ISSUER,
      audience: TOKEN_AUDIENCE,
    });
  } catch {
    return res.status(401).json({ error: "Session expired. Please log in again." });
  }
  if (
    !payload ||
    typeof payload !== "object" ||
    typeof payload.sub !== "string" ||
    !ObjectId.isValid(payload.sub) ||
    typeof payload.jti !== "string"
  )
    return res.status(401).json({ error: "Session expired. Please log in again." });

  try {
    const session = await sessions().findOne({
      _id: payload.jti,
      user_id: new ObjectId(payload.sub),
      expires_at: { $gt: new Date() },
    });
    if (!session)
      return res.status(401).json({ error: "Session expired. Please log in again." });
    req.userId = payload.sub;
    req.sessionId = payload.jti;
    next();
  } catch (error) {
    next(error);
  }
}

// -------------------------------------------------------------- register
router.post(
  "/register",
  authLimiter,
  wrap(async (req, res) => {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      !hasOnlyFields(req.body, ["name", "email", "phone", "password", "otp"])
    ) {
      return res.status(400).json({ error: "Invalid request body." });
    }

    const { name, email, phone, password, otp } = req.body;

    if (typeof name !== "string")
      return res.status(400).json({ error: "Name is required." });
    const cleanName = name.trim();
    const cleanEmail = normalizeEmail(email);

    if (
      cleanName.length < 10 ||
      cleanName.length > 50 ||
      !NAME_RE.test(cleanName)
    )
      return res.status(400).json({
        error: "Name must be 10 to 50 characters using letters, spaces, and periods.",
      });
    if (
      cleanEmail.length < EMAIL_MIN_LENGTH ||
      cleanEmail.length > 50 ||
      !EMAIL_RE.test(cleanEmail)
    )
      return res.status(400).json({ error: "A valid email is required." });
    if (
      phone !== undefined &&
      phone !== null &&
      typeof phone !== "string"
    )
      return res.status(400).json({ error: "Invalid phone number." });
    const cleanPhone = normalizePhone(phone);
    if (cleanPhone === undefined)
      return res.status(400).json({ error: "Invalid phone number." });
    if (
      typeof password !== "string" ||
      Array.from(password).length < PASSWORD_MIN_LENGTH ||
      Buffer.byteLength(password, "utf8") > PASSWORD_MAX_BYTES
    )
      return res
        .status(400)
        .json({
          error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters and no more than ${PASSWORD_MAX_BYTES} UTF-8 bytes.`,
        });
    if (typeof otp !== "string" || !/^\d{6}$/.test(otp))
      return res.status(400).json({ error: "A valid 6-digit email OTP is required." });
    if (
      !(await consumeOtp({
        purpose: "signup",
        channel: "email",
        destination: cleanEmail,
        code: otp,
      }))
    )
      return res.status(400).json({ error: "Email OTP is invalid or expired." });

    const now = new Date();
    const doc = {
      name: cleanName,
      email: cleanEmail,
      password_hash: await bcrypt.hash(password, BCRYPT_ROUNDS),
      email_verified: true,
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
  loginLimiter,
  wrap(async (req, res) => {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      !hasOnlyFields(req.body, ["email", "password"])
    ) {
      return res.status(400).json({ error: "Invalid request body." });
    }

    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password are required." });
    }
    const cleanEmail = normalizeEmail(email);

    if (
      cleanEmail.length < EMAIL_MIN_LENGTH ||
      cleanEmail.length > 50 ||
      !EMAIL_RE.test(cleanEmail)
    )
      return res.status(400).json({ error: "A valid email is required." });
    if (password.length === 0 || Buffer.byteLength(password, "utf8") > PASSWORD_MAX_BYTES)
      return res.status(400).json({ error: "Invalid password." });

    const user = await users().findOne({ email: cleanEmail });

    if (!user) {
      await bcrypt.compare(password, DUMMY_HASH);
      await logAudit(req, {
        actorType: "anonymous",
        email: cleanEmail,
        action: "login_failed",
        details: { reason: "unknown_email" },
      });
      return res.status(401).json({ error: LOGIN_FAILURE_MESSAGE });
    }

    const now = new Date();
    const passwordOk = await bcrypt.compare(password, user.password_hash);
    const locked = Boolean(user.lock_until && user.lock_until > now);
    const active = !user.status || user.status === "active";

    if (!passwordOk || locked || !active) {
      let attempts = user.failed_attempts || 0;
      let newlyLocked = false;
      if (!passwordOk && !locked && active) {
        const updated = await users().findOneAndUpdate(
          { _id: user._id },
          {
            $inc: { failed_attempts: 1 },
            $set: { last_failed_at: now, updated_at: now },
          },
          { returnDocument: "after" },
        );
        attempts = updated?.failed_attempts ?? attempts + 1;
        if (attempts >= MAX_FAILED_ATTEMPTS) {
          newlyLocked = true;
          await users().updateOne(
            { _id: user._id },
            {
              $set: {
                lock_until: new Date(now.getTime() + LOCK_MINUTES * 60000),
                failed_attempts: 0,
                updated_at: now,
              },
            },
          );
        }
      }

      await logAudit(req, {
        actorType: "user",
        actorId: user._id,
        email: cleanEmail,
        action: locked || newlyLocked ? "login_blocked" : "login_failed",
        details: {
          reason: locked
            ? "account_locked"
            : !active
              ? "inactive_account"
              : "wrong_password",
          attempts,
          locked: locked || newlyLocked,
        },
      });
      return res.status(401).json({ error: LOGIN_FAILURE_MESSAGE });
    }

    if (user.phone_verified && user.phone) {
      let challenge;
      try {
        challenge = await beginSmsMfaLogin(user);
        if (!challenge)
          return res.status(429).json({
            error: "Unable to complete sign-in. Please try again later.",
          });
      } catch (error) {
        console.error("MFA code delivery failed:", error.message);
        return res.status(503).json({
          error: "Unable to complete sign-in. Please try again later.",
        });
      }
      await logAudit(req, {
        actorType: "user",
        actorId: user._id,
        email: cleanEmail,
        action: "login_mfa_challenge",
      });
      return res.status(202).json({
        message: "A verification code was sent to your verified mobile number.",
        mfaRequired: true,
        challenge,
      });
    }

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

    await setLoginCookie(res, user);

    res.json({ message: "Logged in.", user: publicUser(user) });
  })
);

// ---------------------------------------------------------- verify MFA code
router.post(
  "/login/mfa/verify",
  authLimiter,
  loginLimiter,
  otpLimiter,
  wrap(async (req, res) => {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      !hasOnlyFields(req.body, ["challenge", "otp"])
    )
      return res.status(400).json({ error: "Invalid request body." });

    const { challenge, otp } = req.body;
    if (
      typeof challenge !== "string" ||
      challenge.length > 2048 ||
      typeof otp !== "string" ||
      !/^\d{6}$/.test(otp)
    )
      return res.status(400).json({ error: "Invalid verification code." });

    let payload;
    try {
      payload = jwt.verify(challenge, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
        issuer: TOKEN_ISSUER,
        audience: `${TOKEN_AUDIENCE}-mfa`,
      });
    } catch {
      return res.status(401).json({ error: "Invalid or expired verification code." });
    }

    if (
      !payload ||
      typeof payload !== "object" ||
      payload.purpose !== "mfa" ||
      typeof payload.sub !== "string" ||
      !ObjectId.isValid(payload.sub)
    )
      return res.status(401).json({ error: "Invalid or expired verification code." });

    const user = await users().findOne({ _id: new ObjectId(payload.sub) });
    if (
      !user ||
      (user.status && user.status !== "active") ||
      !user.phone_verified ||
      !user.phone ||
      (user.lock_until && user.lock_until > new Date())
    )
      return res.status(401).json({ error: "Invalid or expired verification code." });

    const validOtp = await consumeOtp({
      purpose: "mfa",
      channel: "sms",
      destination: user.phone,
      code: otp,
    });
    if (!validOtp) {
      await logAudit(req, {
        actorType: "user",
        actorId: user._id,
        email: user.email,
        action: "login_mfa_failed",
      });
      return res.status(401).json({ error: "Invalid or expired verification code." });
    }

    const now = new Date();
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
      },
    );
    await logAudit(req, {
      actorType: "user",
      actorId: user._id,
      email: user.email,
      action: "login_success",
      details: { mfa: "sms" },
    });
    await setLoginCookie(res, user);
    res.json({ message: "Logged in.", user: publicUser(user) });
  }),
);

// ------------------------------------------------------ password + SMS login
router.post(
  "/login/sms",
  authLimiter,
  loginLimiter,
  otpLimiter,
  wrap(async (req, res) => {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      !hasOnlyFields(req.body, ["phone", "password", "otp"])
    )
      return res.status(400).json({ error: "Invalid request body." });

    const { phone, password, otp } = req.body;
    if (
      typeof phone !== "string" ||
      typeof password !== "string" ||
      typeof otp !== "string"
    )
      return res.status(400).json({ error: "Phone, password, and OTP are required." });
    const cleanPhone = normalizePhone(phone);
    if (!cleanPhone)
      return res.status(400).json({ error: "A valid phone number is required." });
    if (password.length === 0 || Buffer.byteLength(password, "utf8") > PASSWORD_MAX_BYTES)
      return res.status(400).json({ error: "Invalid password." });
    if (!/^\d{6}$/.test(otp))
      return res.status(400).json({ error: "Enter the 6-digit OTP." });

    const user = await users().findOne({ phone: cleanPhone });
    if (!user) {
      await bcrypt.compare(password, DUMMY_HASH);
      await logAudit(req, {
        actorType: "anonymous",
        action: "sms_login_failed",
        details: { reason: "unknown_phone" },
      });
      return res.status(401).json({ error: SMS_LOGIN_FAILURE_MESSAGE });
    }

    const now = new Date();
    const passwordOk = await bcrypt.compare(password, user.password_hash);
    const locked = Boolean(user.lock_until && user.lock_until > now);
    const active = !user.status || user.status === "active";
    if (!passwordOk || locked || !active) {
      let newlyLocked = false;
      if (!passwordOk && !locked && active) {
        const updated = await users().findOneAndUpdate(
          { _id: user._id },
          {
            $inc: { failed_attempts: 1 },
            $set: { last_failed_at: now, updated_at: now },
          },
          { returnDocument: "after" },
        );
        if ((updated?.failed_attempts ?? (user.failed_attempts || 0) + 1) >= MAX_FAILED_ATTEMPTS) {
          newlyLocked = true;
          await users().updateOne(
            { _id: user._id },
            {
              $set: {
                lock_until: new Date(now.getTime() + LOCK_MINUTES * 60000),
                failed_attempts: 0,
                updated_at: now,
              },
            },
          );
        }
      }
      await logAudit(req, {
        actorType: "user",
        actorId: user._id,
        email: user.email,
        action: locked || newlyLocked ? "login_blocked" : "sms_login_failed",
        details: {
          reason: locked
            ? "account_locked"
            : !active
              ? "inactive_account"
              : "wrong_password",
        },
      });
      return res.status(401).json({ error: SMS_LOGIN_FAILURE_MESSAGE });
    }

    const validOtp = await consumeOtp({
      purpose: "login",
      channel: "sms",
      destination: cleanPhone,
      code: otp,
    });
    if (!validOtp) {
      await logAudit(req, {
        actorType: "user",
        actorId: user._id,
        email: user.email,
        action: "sms_login_failed",
        details: { reason: "invalid_or_expired_otp" },
      });
      return res.status(401).json({ error: SMS_LOGIN_FAILURE_MESSAGE });
    }

    await users().updateOne(
      { _id: user._id },
      {
        $set: {
          phone_verified: true,
          mfa_enabled: true,
          failed_attempts: 0,
          last_failed_at: null,
          lock_until: null,
          last_login_at: now,
          updated_at: now,
        },
      },
    );
    await logAudit(req, {
      actorType: "user",
      actorId: user._id,
      email: user.email,
      action: "sms_login_success",
      details: { mfa: "sms" },
    });

    await setLoginCookie(res, user);
    res.json({ message: "Logged in.", user: publicUser({ ...user, phone_verified: true }) });
  }),
);

// ---------------------------------------------------------------- logout
router.post(
  "/logout",
  wrap(async (req, res) => {
    const token = req.cookies?.token;
    let payload;
    if (token) {
      try {
        payload = jwt.verify(token, process.env.JWT_SECRET, {
          algorithms: ["HS256"],
          issuer: TOKEN_ISSUER,
          audience: TOKEN_AUDIENCE,
          ignoreExpiration: true,
        });
      } catch {
        payload = null;
      }
    }
    if (payload && typeof payload === "object" && typeof payload.jti === "string")
      await sessions().deleteOne({ _id: payload.jti });
    res.clearCookie("token", cookieOptions());
    res.json({ message: "Logged out." });
  }),
);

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
