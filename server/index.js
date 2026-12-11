import express from "express";
import fs from "node:fs";
import path from "node:path";
import { query } from "./db.js";
import { checkPassword, COOKIE_NAME, createSession, hashPassword, loadUser, requireUser } from "./auth.js";

const app = express();
app.use(express.json());
app.use(loadUser);

// ---------- Accounts ----------

app.post("/api/signup", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ error: "Name, email and a password of at least 6 characters are needed." });
  }
  const existing = await query("SELECT id FROM users WHERE email = $1", [email.toLowerCase()]);
  if (existing.length) return res.status(409).json({ error: "That email already has an account." });

  const [user] = await query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
    [name, email.toLowerCase(), hashPassword(password)],
  );
  await createSession(res, user.id);
  res.status(201).json(user);
});

app.post("/api/signin", async (req, res) => {
  const { email, password } = req.body;
  const [user] = await query("SELECT * FROM users WHERE email = $1", [String(email).toLowerCase()]);
  if (!user || !checkPassword(String(password), user.password_hash)) {
    return res.status(401).json({ error: "Wrong email or password." });
  }
  await createSession(res, user.id);
  res.json({ id: user.id, name: user.name, email: user.email });
});

app.post("/api/signout", async (req, res) => {
  if (req.sessionToken) await query("DELETE FROM sessions WHERE token = $1", [req.sessionToken]);
  res.clearCookie(COOKIE_NAME);
  res.json({ ok: true });
});

app.get("/api/me", (req, res) => {
  res.json(req.user || null);
});

// ---------- Drawings ----------
// Every query includes user_id, so people can only see and delete their own drawings.

app.get("/api/drawings", requireUser, async (req, res) => {
  const rows = await query(
    "SELECT id, title, created_at FROM drawings WHERE user_id = $1 ORDER BY created_at DESC",
    [req.user.id],
  );
  res.json(rows);
});

// The body is the PNG file itself.
app.post("/api/drawings", requireUser, express.raw({ type: "image/png", limit: "5mb" }), async (req, res) => {
  if (!req.body?.length) return res.status(400).json({ error: "No image received." });
  const title = `Drawing ${new Date().toLocaleString()}`;
  const [drawing] = await query(
    "INSERT INTO drawings (user_id, title, image) VALUES ($1, $2, $3) RETURNING id, title, created_at",
    [req.user.id, title, req.body],
  );
  res.status(201).json(drawing);
});

app.get("/api/drawings/:id/image", requireUser, async (req, res) => {
  const [drawing] = await query("SELECT image FROM drawings WHERE id = $1 AND user_id = $2", [req.params.id, req.user.id]);
  if (!drawing) return res.status(404).end();
  res.type("png").send(drawing.image);
});

app.delete("/api/drawings/:id", requireUser, async (req, res) => {
  await query("DELETE FROM drawings WHERE id = $1 AND user_id = $2", [req.params.id, req.user.id]);
  res.json({ ok: true });
});

// ---------- Errors ----------
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

// ---------- The built website (after `npm run build`) ----------
const dist = path.resolve("dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`AirDraw server on http://localhost:${port}`));
