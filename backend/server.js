import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { connectDb } from "./db.js";
import authRoutes, { initializeAuthIndexes } from "./auth.js";

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not set. Check your .env file.");
}

const app = express();
const configuredFrontendOrigin =
  process.env.FRONTEND_ORIGIN || "http://127.0.0.1:5500";

function isLocalDevelopmentOrigin(origin) {
  if (process.env.NODE_ENV === "production") return false;
  try {
    const url = new URL(origin);
    return (
      url.protocol === "http:" &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
}

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      const isAllowed =
        origin === configuredFrontendOrigin ||
        isLocalDevelopmentOrigin(origin);
      callback(null, isAllowed);
    },
    credentials: true, // lets the browser send the login cookie
  })
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found." }));

// Catches errors thrown inside routes
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong." });
});

const port = process.env.PORT || 3000;
await connectDb();
await initializeAuthIndexes();
app.listen(port, () => console.log(`Server running at http://127.0.0.1:${port}`));
