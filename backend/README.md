# bgdb backend (Node.js + Express + MongoDB Atlas)

## Setup

1. Copy `.env.example` to `.env` and fill in `MONGODB_URI` (your Atlas connection
   string with the real database user and password, no `< >` brackets) and `JWT_SECRET`.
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
| POST   | /api/auth/register  | name, email, phone (optional), password        |
| POST   | /api/auth/login     | email, password. Sets a login cookie          |
| POST   | /api/auth/logout    | Clears the login cookie                        |
| GET    | /api/auth/me        | Returns the logged-in user (needs login)       |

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

Open your frontend at `http://127.0.0.1:5500` (not `localhost:5500`). The page and
the API must both use `127.0.0.1` or the login cookie won't be sent.

## Files

- `server.js` starts the app
- `db.js` connects to Atlas
- `auth.js` register, login, logout, me, and the `requireAuth` middleware
- `audit.js` writes to `audit_logs`

## Not built yet

Email and phone OTP verification (the `verifications` collection is ready),
admin login, and the notifications and reports routes.
