// حبر وعقل — حسابات الزوار: تليفون + باسورد، أو الدخول بحساب جوجل
const ALLOWED = "https://youssefalsemary.github.io";
const ITER = 100000;
const GOOGLE_CLIENT_ID = "398728803064-fgckve8fub7nmpkjlgkqcla98uij1mto.apps.googleusercontent.com";

function cors(origin) {
  const ok = origin === ALLOWED || origin === "http://localhost:8000";
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED,
    "Access-Control-Allow-Headers": "content-type, authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
function json(obj, status, c) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ "content-type": "application/json; charset=utf-8" }, c)
  });
}
function hex(buf) {
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
async function hashPassword(password, saltHex) {
  const enc = new TextEncoder();
  const salt = new Uint8Array(saltHex.match(/.{2}/g).map(h => parseInt(h, 16)));
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, key, 256);
  return hex(bits);
}
function normPhone(raw) {
  let s = String(raw || "").replace(/[^\d+]/g, "");
  if (s.startsWith("+")) s = s.slice(1);
  if (s.startsWith("0020")) s = s.slice(2);
  if (s.startsWith("20")) s = "0" + s.slice(2);
  if (/^1[0125]\d{8}$/.test(s)) s = "0" + s;
  if (!/^01[0125]\d{8}$/.test(s)) return null;
  return "+20" + s.slice(1);
}
function bad(msg, c, status) { return json({ error: msg }, status || 400, c); }

// ---------- جوجل: التحقق من توكن الدخول ----------
let jwksCache = { at: 0, keys: [] };
async function getJwks() {
  const now = Date.now();
  if (jwksCache.keys.length && now - jwksCache.at < 3600000) return jwksCache.keys;
  const res = await fetch("https://www.googleapis.com/oauth2/v3/certs", { cf: { cacheTtl: 3600 } });
  const body = await res.json();
  jwksCache = { at: now, keys: body.keys || [] };
  return jwksCache.keys;
}
function b64urlToBytes(str) {
  let s = String(str).replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function verifyGoogleToken(credential) {
  const parts = String(credential || "").split(".");
  if (parts.length !== 3) return null;
  const dec = new TextDecoder();
  let header, payload;
  try {
    header = JSON.parse(dec.decode(b64urlToBytes(parts[0])));
    payload = JSON.parse(dec.decode(b64urlToBytes(parts[1])));
  } catch (e) { return null; }
  if (payload.aud !== GOOGLE_CLIENT_ID) return null;
  const iss = payload.iss;
  if (iss !== "accounts.google.com" && iss !== "https://accounts.google.com") return null;
  if (!payload.exp || payload.exp * 1000 < Date.now() - 60000) return null;
  if (payload.email_verified === false) return null;
  const keys = await getJwks();
  const jwk = keys.find(k => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey(
    "jwk",
    { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true },
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    b64urlToBytes(parts[2]),
    new TextEncoder().encode(parts[0] + "." + parts[1])
  );
  if (!ok) return null;
  return {
    sub: String(payload.sub || ""),
    email: String(payload.email || ""),
    name: String(payload.name || "").slice(0, 40)
  };
}

async function rateLimit(env, key) {
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare("SELECT n, ts FROM attempts WHERE k = ?").bind(key).first();
  if (row && now - row.ts < 600) {
    if (row.n >= 10) return false;
    await env.DB.prepare("UPDATE attempts SET n = n + 1 WHERE k = ?").bind(key).run();
  } else {
    await env.DB.prepare("INSERT INTO attempts (k, n, ts) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = 1, ts = excluded.ts").bind(key, now).run();
  }
  return true;
}
async function newSession(env, userId) {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = hex(bytes);
  const now = new Date().toISOString();
  await env.DB.prepare("INSERT INTO sessions (token, user_id, created_at, last_seen) VALUES (?, ?, ?, ?)").bind(token, userId, now, now).run();
  return token;
}
function publicUser(row) {
  return {
    id: row.id || row.user_id || null,
    phone: row.phone || "",
    name: row.name || "",
    email: row.email || ""
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const c = cors(origin);
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: c });
    try {
      if (url.pathname === "/health") return json({ ok: true }, 200, c);

      if (url.pathname === "/signup" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const phone = normPhone(body.phone);
        const password = String(body.password || "");
        const name = String(body.name || "").trim().slice(0, 40);
        if (!phone) return bad("phone_invalid", c);
        if (password.length < 8) return bad("password_short", c);
        if (password.length > 128) return bad("password_long", c);
        const ip = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
        if (!(await rateLimit(env, "signup:" + ip))) return bad("rate_limited", c, 429);
        const exists = await env.DB.prepare("SELECT id FROM users WHERE phone = ?").bind(phone).first();
        if (exists) return bad("phone_taken", c, 409);
        const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
        const hash = await hashPassword(password, salt);
        const now = new Date().toISOString();
        const res = await env.DB.prepare("INSERT INTO users (phone, name, salt, hash, created_at) VALUES (?, ?, ?, ?, ?)").bind(phone, name, salt, hash, now).run();
        const userId = res.meta.last_row_id;
        const token = await newSession(env, userId);
        return json({ ok: true, token, user: publicUser({ id: userId, phone, name, email: "" }) }, 201, c);
      }

      if (url.pathname === "/login" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const phone = normPhone(body.phone);
        const password = String(body.password || "");
        if (!phone) return bad("phone_invalid", c);
        const ip = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
        if (!(await rateLimit(env, "login:" + ip + ":" + phone))) return bad("rate_limited", c, 429);
        const user = await env.DB.prepare("SELECT id, phone, name, email, salt, hash FROM users WHERE phone = ?").bind(phone).first();
        if (!user || !user.salt) return bad("wrong_credentials", c, 401);
        const hash = await hashPassword(password, user.salt);
        if (hash !== user.hash) return bad("wrong_credentials", c, 401);
        const token = await newSession(env, user.id);
        return json({ ok: true, token, user: publicUser(user) }, 200, c);
      }

      if (url.pathname === "/google" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const credential = String(body.credential || "");
        if (!credential) return bad("missing_credential", c);
        const ip = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
        if (!(await rateLimit(env, "google:" + ip))) return bad("rate_limited", c, 429);
        const info = await verifyGoogleToken(credential);
        if (!info || !info.sub) return bad("google_invalid", c, 401);
        let user = await env.DB.prepare("SELECT id, phone, name, email FROM users WHERE google_sub = ?").bind(info.sub).first();
        if (!user) {
          const now = new Date().toISOString();
          const res = await env.DB.prepare("INSERT INTO users (google_sub, email, name, created_at) VALUES (?, ?, ?, ?)").bind(info.sub, info.email, info.name, now).run();
          user = { id: res.meta.last_row_id, phone: null, name: info.name, email: info.email };
        }
        const token = await newSession(env, user.id);
        return json({ ok: true, token, user: publicUser(user) }, 200, c);
      }

      if (url.pathname === "/me" && request.method === "GET") {
        const auth = request.headers.get("Authorization") || "";
        const token = auth.replace(/^Bearer\s+/i, "").trim();
        if (!token) return bad("unauthorized", c, 401);
        const row = await env.DB.prepare("SELECT u.id, s.user_id, u.phone, u.name, u.email FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?").bind(token).first();
        if (!row) return bad("unauthorized", c, 401);
        await env.DB.prepare("UPDATE sessions SET last_seen = ? WHERE token = ?").bind(new Date().toISOString(), token).run();
        return json({ ok: true, user: publicUser(row) }, 200, c);
      }

      if (url.pathname === "/update-profile" && request.method === "POST") {
        const auth = request.headers.get("Authorization") || "";
        const token = auth.replace(/^Bearer\s+/i, "").trim();
        if (!token) return bad("unauthorized", c, 401);
        const sess = await env.DB.prepare("SELECT user_id FROM sessions WHERE token = ?").bind(token).first();
        if (!sess) return bad("unauthorized", c, 401);
        let body = {};
        try { body = await request.json(); } catch (e) { body = {}; }
        const name = String(body.name == null ? "" : body.name).trim().slice(0, 40);
        if (name.length < 2) return bad("name_invalid", c, 400);
        await env.DB.prepare("UPDATE users SET name = ? WHERE id = ?").bind(name, sess.user_id).run();
        const row = await env.DB.prepare("SELECT id, phone, name, email FROM users WHERE id = ?").bind(sess.user_id).first();
        return json({ ok: true, user: publicUser(row) }, 200, c);
      }

      if (url.pathname === "/delete-account" && request.method === "POST") {
        const auth = request.headers.get("Authorization") || "";
        const token = auth.replace(/^Bearer\s+/i, "").trim();
        if (!token) return bad("unauthorized", c, 401);
        const row = await env.DB.prepare("SELECT user_id FROM sessions WHERE token = ?").bind(token).first();
        if (!row) return bad("unauthorized", c, 401);
        await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(row.user_id).run();
        await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(row.user_id).run();
        return json({ ok: true }, 200, c);
      }

      if (url.pathname === "/logout" && request.method === "POST") {
        const auth = request.headers.get("Authorization") || "";
        const token = auth.replace(/^Bearer\s+/i, "").trim();
        if (token) await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
        return json({ ok: true }, 200, c);
      }

      return json({ error: "not_found" }, 404, c);
    } catch (e) {
      return json({ error: "server_error", detail: String(e).slice(0, 120) }, 500, c);
    }
  }
};
