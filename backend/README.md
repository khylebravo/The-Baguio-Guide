# bgdb backend (Node.js + Express + MongoDB Atlas)

## Setup

1. Copy `.env.example` to `.env` and fill in `MONGODB_URI`, `JWT_SECRET`,
   `SMS_API_KEY`, and the SMTP settings. Keep all credentials in `.env`, never
   in browser JavaScript or committed source files.
2. In Atlas, make sure Network Access allows your IP.
3. Install and run:

```
npm install
npm run dev
```

You should see `Connected to MongoDB database: bgdb`.
Test it: open http://127.0.0.1:3000/api/health

## Routes

| Method | Path                | What it does                                   |
| ------ | ------------------- | ---------------------------------------------- |
| POST   | /api/auth/register    | name, email, phone (optional), password, OTP |
| POST   | /api/auth/login       | email, password. Sets a login cookie         |
| POST   | /api/auth/otp/request | Request email signup or SMS login OTP        |
| POST   | /api/auth/login/sms   | phone, OTP. Sets a login cookie              |
| POST   | /api/auth/logout      | Clears the login cookie                       |
| GET    | /api/auth/me          | Returns the logged-in user (needs login)      |

Registration names must be 10-50 letters, spaces, or periods; email addresses
must be valid and 20-50 characters; and passwords must be 8-50 characters and
cannot contain `<` or `>`. Login uses the same email and password rules.
Auth routes require string values for these fields before querying or writing
to MongoDB, so request objects cannot be used as query operators. Phone numbers are optional at registration and must be 10 or 11 digits when
supplied.
Signup requires an email OTP before the account is created. SMS OTP is for
existing accounts; add a phone number during signup to enable SMS login.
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
these values locally before requesting an OTP. `OTP_SECRET` is optional; when
absent, OTP hashes use `JWT_SECRET`. The existing ignored `.env` file is not
changed by this implementation.

Behavior: passwords are hashed with bcrypt, 5 wrong passwords lock the account
for 15 minutes, and every register and login attempt is written to `audit_logs`.

## Calling it from your HTML/JS frontend

```js
const API = "http://127.0.0.1:3000/api/auth";

const res = await fetch(`${API}/login`, {
  method: "POST",
  credentials: "include", // required so the cookie is saved and sent
  headers: { "Content-Type": "application/json" },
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
- `auth.js` register, login, logout, me, and the `requireAuth` middleware
- `audit.js` writes to `audit_logs`

## Not built yet

Admin login and the notifications and reports routes.
