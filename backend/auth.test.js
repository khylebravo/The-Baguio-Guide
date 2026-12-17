import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import cookieParser from "cookie-parser";
import express from "express";

if (!process.env.JWT_SECRET)
  process.env.JWT_SECRET = "test-only-jwt-secret-with-at-least-32-bytes";

const { default: authRoutes } = await import("./auth.js");
const { default: oauthRoutes } = await import("./oauth.js");
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth/oauth", oauthRoutes);
app.use("/api/auth", authRoutes);

let server;
let apiBase;

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  apiBase = `http://127.0.0.1:${server.address().port}/api/auth`;
});

after(async () => {
  if (server)
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
});

async function csrfCredentials() {
  const response = await fetch(`${apiBase}/csrf`);
  const data = await response.json();
  const cookie = response.headers.get("set-cookie")?.split(";")[0];
  assert.equal(response.status, 200);
  assert.equal(typeof data.csrfToken, "string");
  assert.ok(cookie);
  return { cookie, csrfToken: data.csrfToken };
}

async function post(path, { cookie, csrfToken }, payload = {}) {
  return fetch(`${apiBase}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify(payload),
  });
}

test("mutating auth requests reject missing CSRF tokens", async () => {
  const response = await fetch(`${apiBase}/logout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(response.status, 403);
});

test("valid CSRF token allows logout and clears the request", async () => {
  const credentials = await csrfCredentials();
  const response = await post("/logout", credentials);
  assert.equal(response.status, 200);
});

test("auth endpoints reject NoSQL operator objects, unknown fields, and weak passwords", async () => {
  const credentials = await csrfCredentials();
  const operatorResponse = await post("/login", credentials, {
    email: { $ne: null },
    password: "example-password",
  });
  assert.equal(operatorResponse.status, 400);

  const extraFieldResponse = await post("/login", credentials, {
    email: "traveler@example.com",
    password: "example-password",
    filter: { $where: "true" },
  });
  assert.equal(extraFieldResponse.status, 400);

  const weakPasswordResponse = await post("/register", credentials, {
    name: "Baguio Traveler",
    email: "traveler@example.com",
    password: "Short123!",
    otp: "123456",
  });
  assert.equal(weakPasswordResponse.status, 400);
});

test("password reset endpoints validate delivery choices and new passwords", async () => {
  const credentials = await csrfCredentials();
  const invalidChannel = await post(
    "/password-reset/request",
    credentials,
    { email: "traveler@example.com", channel: "whatsapp" },
  );
  assert.equal(invalidChannel.status, 400);

  const extraField = await post(
    "/password-reset/request",
    credentials,
    {
      email: "traveler@example.com",
      channel: "email",
      destination: "attacker@example.com",
    },
  );
  assert.equal(extraField.status, 400);

  const weakPassword = await post(
    "/password-reset/confirm",
    credentials,
    {
      email: "traveler@example.com",
      channel: "email",
      otp: "123456",
      password: "Short123!",
    },
  );
  assert.equal(weakPassword.status, 400);
});

test("login requests are rate-limited by client IP", async () => {
  const credentials = await csrfCredentials();
  let limited = false;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const response = await post("/login", credentials, {});
    if (response.status === 429) {
      const data = await response.json();
      limited = true;
      assert.match(data.error, /try again in about \d+ minutes?/i);
      assert.ok(Number(response.headers.get("retry-after")) > 0);
      break;
    }
    assert.equal(response.status, 400);
  }
  assert.ok(limited, "Expected the login rate limiter to return HTTP 429.");
});

test("social sign-in redirects with setup feedback when provider credentials are absent", async () => {
  const keys = [
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "GOOGLE_REDIRECT_URI",
    "FACEBOOK_APP_ID",
    "FACEBOOK_APP_SECRET",
    "FACEBOOK_REDIRECT_URI",
  ];
  const previous = new Map(keys.map((key) => [key, process.env[key]]));
  keys.forEach((key) => delete process.env[key]);
  try {
    for (const provider of ["google", "facebook"]) {
      const response = await fetch(`${apiBase}/oauth/${provider}/start`, {
        redirect: "manual",
      });
      assert.equal(response.status, 303);
      const redirect = new URL(response.headers.get("location"));
      assert.equal(redirect.searchParams.get("oauth"), "error");
      assert.equal(
        redirect.searchParams.get("reason"),
        "provider_not_configured",
      );
    }
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("OAuth MFA challenge cannot be retrieved without its short-lived cookie", async () => {
  const response = await fetch(`${apiBase}/oauth/mfa/challenge`);
  const data = await response.json();
  assert.equal(response.status, 401);
  assert.equal(data.error, "No pending sign-in verification.");
  assert.equal(response.headers.get("cache-control"), "no-store");
});
