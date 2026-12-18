// Verifies a Supabase access token ("Authorization: Bearer <jwt>") by asking Supabase who it belongs to.
export async function verifyUser(req, { url, anonKey }) {
  const m = /^Bearer (.+)$/.exec(req.headers.authorization ?? '');
  if (!m || !url || !anonKey) return null;
  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${m[1]}`, apikey: anonKey },
    });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
