import crypto from "node:crypto";
import { query } from "./db.js";

const SESSION_DAYS = 30;
export const COOKIE_NAME = "airdraw_session";

// ---------- Passwords ----------
// scrypt is a slow hash built into Node. The random salt makes two equal
// passwords produce different hashes.

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function checkPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const attempt = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(attempt, Buffer.from(hash, "hex"));
}

// ---------- Sessions ----------

export async function createSession(res, userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await query("INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, $3)", [token, userId, expires]);
  res.cookie(COOKIE_NAME, token, { httpOnly: true, sameSite: "lax", expires });
}

function readToken(req) {
  // The Cookie header looks like "a=1; airdraw_session=abc".
  const cookies = Object.fromEntries((req.headers.cookie || "").split("; ").map((c) => c.split("=")));
  return cookies[COOKIE_NAME];
}

/** Express middleware: sets req.user if the session cookie is valid. */
export async function loadUser(req, _res, next) {
  const token = readToken(req);
  if (token) {
    const rows = await query(
      `SELECT users.id, users.name, users.email
         FROM sessions JOIN users ON users.id = sessions.user_id
        WHERE sessions.token = $1 AND sessions.expires_at > now()`,
      [token],
    );
    req.user = rows[0] || null;
    req.sessionToken = token;
  }
  next();
}

/** Express middleware: stop with 401 unless signed in. */
export function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Please sign in first." });
  next();
}
