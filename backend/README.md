# bgdb backend (Node.js + Express + MongoDB Atlas)

## Setup

1. If `backend/.env` does not exist, copy `.env.example` to `.env`; otherwise
   add the needed values to your existing file. Fill in `MONGODB_URI`,
   `JWT_SECRET`, `SMS_API_KEY`, SMTP settings, and credentials for the social
   providers you want to enable. Keep all credentials in `.env`, never in
   browser JavaScript or committed source files.
   `JWT_SECRET` must be at least 32 bytes. Generate one with
   `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
2. In Atlas, make sure Network Access allows your IP.
3. Install and run:

```
npm install
npm test
npm run dev
```

You should see `Connected to MongoDB database: bgdb`.
Test it: open http://127.0.0.1:3000/api/health

## Routes

| Method | Path                     | What it does                                      |
| ------ | ------------------------ | ------------------------------------------------- |
| POST   | /api/auth/register       | name, email, phone (optional), password, OTP      |
| POST   | /api/auth/login          | email, password. May start SMS MFA                |
| POST   | /api/auth/login/mfa/verify | challenge, OTP. Completes SMS MFA login        |
| POST   | /api/auth/otp/request    | Request email signup or SMS login OTP             |
| POST   | /api/auth/password-reset/request | Request a reset OTP at a verified email or phone |
| POST   | /api/auth/password-reset/confirm | Verify reset OTP and set a new password         |
| POST   | /api/auth/login/sms      | phone, password, OTP. Verifies phone and signs in |
| POST   | /api/auth/logout         | Revokes the session and clears the cookie        |
| GET    | /api/auth/me             | Returns the logged-in user (needs login)          |
| GET    | /api/auth/csrf           | Issues the CSRF cookie and request token          |
| GET    | /api/auth/oauth/google/start | Starts Google sign-in                           |
| GET    | /api/auth/oauth/facebook/start | Starts Facebook sign-in                       |

Registration names must be 10-50 letters, spaces, or periods; email addresses
must be valid and 6-50 characters. New passwords must contain at least 12
characters and fit within bcrypt's 72-byte input limit; existing shorter
passwords remain usable for sign-in. Phone numbers are optional at registration
and must be 10 or 11 digits when supplied. Auth routes validate value types and
formats before constructing fixed MongoDB query objects, preventing request
objects from being interpreted as NoSQL operators.

Signup requires an email OTP before the account is created. SMS sign-in requires
the account password and SMS OTP; successful verification marks the phone as
verified and enables MFA for that account. Password sign-in for an account
with a verified phone requires a second SMS code. Configure the SMS provider
before enabling phone verification. Password recovery can send an OTP to the
account's verified email or verified phone; the account email identifies the
account, and unverified contact details cannot be used for recovery. A
successful password reset revokes the account's existing sessions.
Verification codes are stored as keyed hashes in the `otp_verifications`
collection, expire after five minutes, and allow at most five guesses. This
separate collection avoids conflicting with the legacy `verifications`
collection's MongoDB schema validator.

Signup email OTPs use SMTP configured by `SMTP_HOST`, `SMTP_PORT`,
`SMTP_USER`, `SMTP_PASS`, and optionally `SMTP_FROM` and `SMTP_SECURE`. SMS
login OTPs use the provider endpoint configured by `SMS_API_URL` (defaulting
to `/api/v1/send/sms`) and `SMS_API_KEY`; the recipient must be a supported
Philippine phone number. The provider may use its own email/push fallback when
SMS delivery fails, but direct signup email OTPs are sent via SMTP. Configure
these values locally before requesting an OTP. `OTP_SECRET` is
optional; when absent, OTP hashes use `JWT_SECRET`. The existing ignored `.env`
file is not changed by this implementation.

Passwords are hashed with bcrypt (12 rounds). Login endpoints are rate-limited
to 10 attempts per IP every 15 minutes, and five wrong passwords lock an
account for 15 minutes. Failed login responses do not reveal whether an
account exists, is locked, or is active. JWTs are restricted to HS256 with
issuer/audience validation and a seven-day expiry; each JWT is backed by an
expiring MongoDB session record, so logout revokes it immediately. Mutating
auth requests require the signed CSRF token returned by `/api/auth/csrf`.
On deployment, users with existing stateless login cookies must sign in again.
The web client warns after 14 minutes without activity and calls the logout
route after 15 minutes if the user does not choose to stay signed in.
Register/login attempts are written to `audit_logs`.

## Google and Facebook sign-in

The social buttons use server-side OAuth authorization-code flows. Google uses
PKCE and verifies the returned ID token. Facebook's token is checked against
the configured app before its profile is used. OAuth state is single-use,
expires after ten minutes, and is tied to an HTTP-only cookie.

Create OAuth web-app credentials with these exact callback URLs (adjust the
hostname/port if your backend uses a different origin), then put the client
IDs and secrets in `backend/.env`:

- Google: `http://127.0.0.1:3000/api/auth/oauth/google/callback`
- Facebook: `http://127.0.0.1:3000/api/auth/oauth/facebook/callback`

Set `BACKEND_ORIGIN` to the backend's public origin and `FRONTEND_ORIGIN` to
the website's origin. `FRONTEND_AUTH_REDIRECT` can override the default return
page (`/Php/index.html`). For production, use HTTPS and register the production
callback URLs with each provider. `FACEBOOK_GRAPH_VERSION` defaults to `v27.0`.
Social login stays disabled for a provider until its ID and secret are set.

Google can link to an existing account only when Google confirms the email and
the local account has a verified email. Facebook identities are not silently
linked to existing local accounts; use the existing sign-in method for those
accounts. Accounts with verified phone numbers must also complete the existing
SMS MFA challenge after provider verification. Email addresses must be valid
and 6-50 characters.

## Calling it from your HTML/JS frontend

```js
const API = "http://127.0.0.1:3000/api/auth";

const csrfResponse = await fetch(`${API}/csrf`, {
  credentials: "include",
});
const { csrfToken } = await csrfResponse.json();
const res = await fetch(`${API}/login`, {
  method: "POST",
  credentials: "include", // required so the cookie is saved and sent
  headers: {
    "Content-Type": "application/json",
    "X-CSRF-Token": csrfToken,
  },
  body: JSON.stringify({ email, password }),
});
const data = await res.json();
```

Open your frontend using a local web server, such as
`http://127.0.0.1:5500` or `http://localhost:5500` (other local HTTP ports are
allowed in development). Do not open the HTML file directly. The frontend
selects the matching API hostname so the login cookie stays on the same host.
The frontend defaults to `http://127.0.0.1:3000/api/auth`; define
`window.AUTH_API_BASE` before loading `script.js` to use another backend URL.

## Files

- `server.js` starts the app
- `db.js` connects to Atlas
- `auth.js` register, login, MFA, sessions, logout, me, and `requireAuth`
- `oauth.js` Google and Facebook OAuth callbacks and account linking
- `audit.js` writes to `audit_logs`

## Not included in this change

The admin login/dashboard remains a browser-only demo and is not protected by
these customer authentication routes. The notifications and reports routes
are not implemented.
