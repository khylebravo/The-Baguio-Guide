import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { getDb } from "./db.js";
import { logAudit } from "./audit.js";
import { beginSmsMfaLogin, setLoginCookie } from "./auth.js";

const router = Router();
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;
const OAUTH_MFA_TTL_MS = 5 * 60 * 1000;
const BCRYPT_ROUNDS = 12;
const EMAIL_RE =
  /^[A-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?$/i;

const oauthStates = () => getDb().collection("oauth_states");
const oauthAccounts = () => getDb().collection("oauth_accounts");
const users = () => getDb().collection("users");
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

class OAuthFlowError extends Error {
  constructor(reason) {
    super(reason);
    this.reason = reason;
  }
}

function providerConfig(provider) {
  const backendOrigin =
    process.env.BACKEND_ORIGIN || `http://127.0.0.1:${process.env.PORT || 3000}`;
  const clientId =
    provider === "google"
      ? process.env.GOOGLE_CLIENT_ID
      : process.env.FACEBOOK_APP_ID;
  const clientSecret =
    provider === "google"
      ? process.env.GOOGLE_CLIENT_SECRET
      : process.env.FACEBOOK_APP_SECRET;
  const callbackEnv =
    provider === "google" ? "GOOGLE_REDIRECT_URI" : "FACEBOOK_REDIRECT_URI";
  const callbackUri =
    process.env[callbackEnv] ||
    new URL(`/api/auth/oauth/${provider}/callback`, backendOrigin).toString();
  return { clientId, clientSecret, callbackUri };
}

function hasProviderConfig(config) {
  return Boolean(config.clientId && config.clientSecret && config.callbackUri);
}

function facebookGraphVersion() {
  const version = process.env.FACEBOOK_GRAPH_VERSION || "v27.0";
  if (!/^v\d+\.\d+$/.test(version))
    throw new OAuthFlowError("provider_failure");
  return version;
}

function frontendRedirect(res, status, reason) {
  const frontendOrigin =
    process.env.FRONTEND_ORIGIN || "http://127.0.0.1:5500";
  const redirectUrl = new URL(
    process.env.FRONTEND_AUTH_REDIRECT || "/Php/index.html",
    frontendOrigin,
  );
  redirectUrl.searchParams.set("oauth", status);
  if (reason) redirectUrl.searchParams.set("reason", reason);
  return res.redirect(303, redirectUrl.toString());
}

function stateCookieName(provider) {
  return `oauth_state_${provider}`;
}

function stateCookieOptions(provider) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: OAUTH_STATE_TTL_MS,
    path: `/api/auth/oauth/${provider}`,
  };
}

function withoutCookieExpiry(options) {
  const { maxAge, ...clearOptions } = options;
  return clearOptions;
}

function mfaChallengeCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: OAUTH_MFA_TTL_MS,
    path: "/api/auth/oauth/mfa",
  };
}

function hashState(state) {
  return createHash("sha256").update(state).digest("hex");
}

async function createOAuthState(res, provider, codeVerifier = null) {
  const state = randomBytes(32).toString("base64url");
  await oauthStates().insertOne({
    _id: hashState(state),
    provider,
    code_verifier: codeVerifier,
    created_at: new Date(),
    expires_at: new Date(Date.now() + OAUTH_STATE_TTL_MS),
  });
  res.cookie(stateCookieName(provider), state, stateCookieOptions(provider));
  return state;
}

async function consumeOAuthState(req, res, provider) {
  const cookieName = stateCookieName(provider);
  const cookieState = req.cookies?.[cookieName];
  const queryState = req.query.state;
  res.clearCookie(
    cookieName,
    withoutCookieExpiry(stateCookieOptions(provider)),
  );
  if (
    typeof cookieState !== "string" ||
    cookieState.length !== 43 ||
    typeof queryState !== "string" ||
    queryState.length !== 43
  )
    return null;

  const cookieBuffer = Buffer.from(cookieState);
  const queryBuffer = Buffer.from(queryState);
  if (
    cookieBuffer.length !== queryBuffer.length ||
    !timingSafeEqual(cookieBuffer, queryBuffer)
  )
    return null;

  return oauthStates().findOneAndDelete({
    _id: hashState(queryState),
    provider,
    expires_at: { $gt: new Date() },
  });
}

function googleClient(config) {
  return new OAuth2Client({
    clientId: config.clientId,
    clientSecret: config.clientSecret,
    redirectUri: config.callbackUri,
  });
}

async function fetchProviderJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      ...options.headers,
    },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok)
    throw new OAuthFlowError("provider_failure");
  const data = await response.json();
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new OAuthFlowError("provider_failure");
  return data;
}

async function getGoogleProfile(config, code, codeVerifier) {
  const client = googleClient(config);
  const { tokens } = await client.getToken({ code, codeVerifier });
  if (typeof tokens.id_token !== "string")
    throw new OAuthFlowError("provider_failure");

  const ticket = await client.verifyIdToken({
    idToken: tokens.id_token,
    audience: config.clientId,
  });
  const payload = ticket.getPayload();
  if (
    !payload ||
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    payload.email_verified !== true
  )
    throw new OAuthFlowError("email_unavailable");

  return {
    subject: payload.sub,
    email: payload.email,
    emailVerified: true,
    name: payload.name,
  };
}

async function getFacebookProfile(config, code) {
  const version = facebookGraphVersion();

  const tokenUrl = new URL(
    `https://graph.facebook.com/${version}/oauth/access_token`,
  );
  tokenUrl.searchParams.set("client_id", config.clientId);
  tokenUrl.searchParams.set("client_secret", config.clientSecret);
  tokenUrl.searchParams.set("redirect_uri", config.callbackUri);
  tokenUrl.searchParams.set("code", code);
  const tokenData = await fetchProviderJson(tokenUrl);
  if (typeof tokenData.access_token !== "string")
    throw new OAuthFlowError("provider_failure");

  const debugUrl = new URL(
    `https://graph.facebook.com/${version}/debug_token`,
  );
  debugUrl.searchParams.set("input_token", tokenData.access_token);
  debugUrl.searchParams.set(
    "access_token",
    `${config.clientId}|${config.clientSecret}`,
  );
  const debugData = await fetchProviderJson(debugUrl);
  if (
    debugData.data?.is_valid !== true ||
    debugData.data.app_id !== config.clientId ||
    typeof debugData.data.user_id !== "string"
  )
    throw new OAuthFlowError("provider_failure");

  const profileUrl = new URL(`https://graph.facebook.com/${version}/me`);
  profileUrl.searchParams.set("fields", "id,name,email");
  profileUrl.searchParams.set(
    "appsecret_proof",
    createHmac("sha256", config.clientSecret)
      .update(tokenData.access_token)
      .digest("hex"),
  );
  const profile = await fetchProviderJson(profileUrl, {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (
    typeof profile.id !== "string" ||
    profile.id !== debugData.data.user_id ||
    typeof profile.email !== "string"
  )
    throw new OAuthFlowError("email_unavailable");

  return {
    subject: profile.id,
    email: profile.email,
    emailVerified: false,
    name: profile.name,
  };
}

function normalizeOAuthEmail(value) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length >= 6 && email.length <= 50 && EMAIL_RE.test(email)
    ? email
    : null;
}

function normalizeOAuthName(value, provider) {
  const fallback = provider === "google" ? "Google Account" : "Facebook Account";
  if (typeof value !== "string") return fallback;
  const name = value
    .normalize("NFC")
    .replace(/[^\p{L}\p{M} .]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 50);
  return name.length >= 10 ? name : fallback;
}

async function linkProviderAccount(provider, profile, user) {
  const accounts = oauthAccounts();
  try {
    await accounts.insertOne({
      provider,
      provider_user_id: profile.subject,
      user_id: user._id,
      email: profile.email,
      created_at: new Date(),
    });
  } catch (error) {
    if (error.code === 11000) throw new OAuthFlowError("account_exists");
    throw error;
  }
}

async function findOrCreateUser(provider, profile) {
  if (
    typeof profile.subject !== "string" ||
    !profile.subject ||
    profile.subject.length > 255
  )
    throw new OAuthFlowError("provider_failure");

  const email = normalizeOAuthEmail(profile.email);
  if (!email) throw new OAuthFlowError("email_unavailable");

  const existingLink = await oauthAccounts().findOne({
    provider,
    provider_user_id: profile.subject,
  });
  if (existingLink) {
    const linkedUser = await users().findOne({ _id: existingLink.user_id });
    if (!linkedUser || (linkedUser.status && linkedUser.status !== "active"))
      throw new OAuthFlowError("account_unavailable");
    return linkedUser;
  }

  const existingUser = await users().findOne({ email });
  if (existingUser) {
    const canLinkVerifiedGoogleAccount =
      provider === "google" &&
      profile.emailVerified &&
      existingUser.email_verified === true &&
      (!existingUser.status || existingUser.status === "active");
    if (!canLinkVerifiedGoogleAccount)
      throw new OAuthFlowError("account_exists");
    await linkProviderAccount(provider, profile, existingUser);
    return existingUser;
  }

  const now = new Date();
  const user = {
    name: normalizeOAuthName(profile.name, provider),
    email,
    password_hash: await bcrypt.hash(
      randomBytes(32).toString("base64url"),
      BCRYPT_ROUNDS,
    ),
    email_verified: profile.emailVerified,
    phone_verified: false,
    status: "active",
    failed_attempts: 0,
    last_failed_at: null,
    lock_until: null,
    last_login_at: now,
    created_at: now,
    updated_at: now,
  };

  let inserted;
  try {
    inserted = await users().insertOne(user);
  } catch (error) {
    if (error.code === 11000) throw new OAuthFlowError("account_exists");
    throw error;
  }
  const savedUser = { ...user, _id: inserted.insertedId };
  await linkProviderAccount(provider, profile, savedUser);
  return savedUser;
}

async function beginGoogleLogin(_req, res) {
  const config = providerConfig("google");
  if (!hasProviderConfig(config))
    return frontendRedirect(res, "error", "provider_not_configured");
  const client = googleClient(config);
  const { codeVerifier, codeChallenge } =
    await client.generateCodeVerifierAsync();
  const state = await createOAuthState(res, "google", codeVerifier);
  return res.redirect(
    302,
    client.generateAuthUrl({
      access_type: "online",
      prompt: "select_account",
      scope: ["openid", "email", "profile"],
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
    }),
  );
}

async function beginFacebookLogin(_req, res) {
  const config = providerConfig("facebook");
  if (!hasProviderConfig(config))
    return frontendRedirect(res, "error", "provider_not_configured");
  const version = facebookGraphVersion();
  const state = await createOAuthState(res, "facebook");
  const authorizationUrl = new URL(
    `https://www.facebook.com/${version}/dialog/oauth`,
  );
  authorizationUrl.searchParams.set("client_id", config.clientId);
  authorizationUrl.searchParams.set("redirect_uri", config.callbackUri);
  authorizationUrl.searchParams.set("response_type", "code");
  authorizationUrl.searchParams.set("scope", "email,public_profile");
  authorizationUrl.searchParams.set("state", state);
  return res.redirect(302, authorizationUrl.toString());
}

async function finishProviderLogin(req, res, provider) {
  const state = await consumeOAuthState(req, res, provider);
  if (!state) return frontendRedirect(res, "error", "state_invalid");
  if (req.query.error) return frontendRedirect(res, "error", "cancelled");
  if (typeof req.query.code !== "string" || req.query.code.length > 4096)
    return frontendRedirect(res, "error", "provider_failure");

  const config = providerConfig(provider);
  if (!hasProviderConfig(config))
    return frontendRedirect(res, "error", "provider_not_configured");

  const profile =
    provider === "google"
      ? await getGoogleProfile(config, req.query.code, state.code_verifier)
      : await getFacebookProfile(config, req.query.code);
  const user = await findOrCreateUser(provider, profile);
  if (user.phone_verified && user.phone) {
    let challenge;
    try {
      challenge = await beginSmsMfaLogin(user);
    } catch (error) {
      console.error("OAuth MFA code delivery failed:", error.message);
      return frontendRedirect(res, "error", "mfa_unavailable");
    }
    if (!challenge)
      return frontendRedirect(res, "error", "mfa_unavailable");
    res.cookie(
      "oauth_mfa_challenge",
      challenge,
      mfaChallengeCookieOptions(),
    );
    await logAudit(req, {
      actorType: "user",
      actorId: user._id,
      email: user.email,
      action: "oauth_login_mfa_challenge",
      details: { provider },
    });
    return frontendRedirect(res, "mfa_required");
  }
  await logAudit(req, {
    actorType: "user",
    actorId: user._id,
    email: user.email,
    action: "oauth_login_success",
    details: { provider },
  });
  await setLoginCookie(res, user);
  return frontendRedirect(res, "success");
}

function callback(provider) {
  return async (req, res) => {
    try {
      return await finishProviderLogin(req, res, provider);
    } catch (error) {
      res.clearCookie(
        stateCookieName(provider),
        withoutCookieExpiry(stateCookieOptions(provider)),
      );
      const reason =
        error instanceof OAuthFlowError ? error.reason : "provider_failure";
      if (!(error instanceof OAuthFlowError))
        console.error(`${provider} OAuth callback failed.`);
      return frontendRedirect(res, "error", reason);
    }
  };
}

export async function initializeOAuthIndexes() {
  await oauthStates().createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
  await oauthAccounts().createIndex(
    { provider: 1, provider_user_id: 1 },
    { unique: true },
  );
  await oauthAccounts().createIndex(
    { user_id: 1, provider: 1 },
    { unique: true },
  );
}

router.get("/google/start", wrap(beginGoogleLogin));
router.get("/google/callback", callback("google"));
router.get("/facebook/start", wrap(beginFacebookLogin));
router.get("/facebook/callback", callback("facebook"));
router.get("/mfa/challenge", (req, res) => {
  const challenge = req.cookies?.oauth_mfa_challenge;
  res.clearCookie(
    "oauth_mfa_challenge",
    withoutCookieExpiry(mfaChallengeCookieOptions()),
  );
  res.set("Cache-Control", "no-store");
  if (typeof challenge !== "string" || challenge.length > 2048)
    return res.status(401).json({ error: "No pending sign-in verification." });
  return res.json({ challenge });
});

export default router;
