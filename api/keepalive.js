// Keepalive endpoint. A Vercel Cron calls it every 3 days so the free Supabase
// project never sees 7 days without database activity (it pauses itself after
// that, and every sign-in then fails).
//
// It makes a deliberately failed sign-in. The auth service must read the users
// table to know the login is wrong, so an "invalid credentials" answer proves
// the database responded. Nothing is created or changed. No secret is needed.
export default async function handler(req, res) {
  const startedAt = Date.now();
  const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const key =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    res.status(500).json({ ok: false, error: "Supabase is not configured" });
    return;
  }
  try {
    const r = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ email: "keepalive@invalid.test", password: "keepalive-not-a-real-password" }),
      signal: AbortSignal.timeout(20000),
    });
    const text = await r.text();
    const alive = r.status === 429 || /invalid_credentials|Invalid login credentials/.test(text);
    res.status(alive ? 200 : 502).json({
      ok: alive,
      reason: "keepalive",
      timestamp: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
    });
  } catch {
    res.status(502).json({ ok: false, error: "Keepalive failed", durationMs: Date.now() - startedAt });
  }
}
