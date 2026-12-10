// Keepalive endpoint. A Vercel Cron calls it every 3 days so the free Supabase
// project never sees 7 days without database activity (it pauses itself after
// that, and every sign-in then fails).
//
// It makes a deliberately failed sign-in. The auth service must read the users
// table to know the login is wrong, so an "invalid credentials" answer proves
// the database responded. No secret is needed.
// The demo school's homework would all read "Overdue" a few weeks after seeding,
// so the same cron moves past due dates forward. It signs in as the published demo
// teacher accounts, which may only edit their own homework in the sample school.
const DEMO_TEACHERS = ["teacher@demo.com", "classteacher@demo.com", "teacher1@demo.com"];

async function rollDemoHomework(url, key) {
  const today = new Date().toISOString().slice(0, 10);
  let moved = 0;
  for (const email of DEMO_TEACHERS) {
    const auth = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: "Demo123$" }),
      signal: AbortSignal.timeout(10000),
    });
    if (!auth.ok) continue;
    const { access_token: token, user } = await auth.json();
    const headers = { apikey: key, Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
    const found = await fetch(`${url}/rest/v1/homework?teacher_id=eq.${user.id}&due_date=lt.${today}&select=id`, {
      headers,
      signal: AbortSignal.timeout(10000),
    });
    if (!found.ok) continue;
    for (const { id } of await found.json()) {
      const due = new Date(Date.now() + (4 + (moved % 5) * 4) * 86400000).toISOString().slice(0, 10);
      const patched = await fetch(`${url}/rest/v1/homework?id=eq.${id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ due_date: due }),
        signal: AbortSignal.timeout(10000),
      });
      if (patched.ok) moved += 1;
    }
  }
  return moved;
}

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
    // Never let the tidy-up change the keepalive result.
    const homeworkMoved = alive ? await rollDemoHomework(url, key).catch(() => 0) : 0;
    res.status(alive ? 200 : 502).json({
      ok: alive,
      homeworkMoved,
      reason: "keepalive",
      timestamp: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
    });
  } catch {
    res.status(502).json({ ok: false, error: "Keepalive failed", durationMs: Date.now() - startedAt });
  }
}
