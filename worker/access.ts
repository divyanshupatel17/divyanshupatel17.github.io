import type { Env } from './util';

interface Jwk { kid: string; kty: string; n: string; e: string; alg?: string }
let certs: { at: number; keys: Jwk[] } | null = null;

function b64urlDecode(s: string): Uint8Array<ArrayBuffer> {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

async function keys(team: string): Promise<Jwk[]> {
  if (certs && Date.now() - certs.at < 60 * 60 * 1000) return certs.keys;
  const res = await fetch(`https://${team}.cloudflareaccess.com/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error('could not load Access certs');
  certs = { at: Date.now(), keys: ((await res.json()) as { keys: Jwk[] }).keys };
  return certs.keys;
}

/** The signed-in Cloudflare Access email, or null. Fails closed when Access is not configured. */
export async function accessEmail(req: Request, env: Env): Promise<string | null> {
  const team = env.ACCESS_TEAM?.trim();
  const aud = env.ACCESS_AUD?.trim();
  const token = req.headers.get('cf-access-jwt-assertion');
  if (!team || !aud || !token) return null;
  try {
    const [h, p, s] = token.split('.');
    const header = JSON.parse(new TextDecoder().decode(b64urlDecode(h))) as { kid: string; alg: string };
    const payload = JSON.parse(new TextDecoder().decode(b64urlDecode(p))) as {
      aud: string | string[]; exp: number; iss: string; email?: string;
    };
    if (header.alg !== 'RS256') return null;
    const jwk = (await keys(team)).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey(
      'jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'],
    );
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlDecode(s), new TextEncoder().encode(`${h}.${p}`));
    const audOk = (Array.isArray(payload.aud) ? payload.aud : [payload.aud]).includes(aud);
    const fresh = payload.exp * 1000 > Date.now();
    const issOk = payload.iss === `https://${team}.cloudflareaccess.com`;
    return ok && audOk && fresh && issOk ? payload.email ?? 'access-user' : null;
  } catch {
    return null;
  }
}
