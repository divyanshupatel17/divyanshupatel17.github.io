export interface D1Result<T> { results: T[] }
export interface D1Stmt {
  bind(...v: unknown[]): D1Stmt;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<D1Result<T>>;
  run(): Promise<unknown>;
}
export interface R2Obj {
  body: ReadableStream;
  size: number;
  httpMetadata?: { contentType?: string };
}

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  DB: { prepare(sql: string): D1Stmt; batch(s: D1Stmt[]): Promise<unknown> };
  FILES: {
    get(key: string): Promise<R2Obj | null>;
    put(key: string, body: ReadableStream | ArrayBuffer | Uint8Array, opts?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
    delete(key: string | string[]): Promise<void>;
  };
  HANDLE: string;
  ACCESS_TEAM: string;
  ACCESS_AUD: string;
  SIGNING_SECRET?: string;
  BOT_TOKEN?: string;
  OWNER_TOKEN?: string;
}

export interface Ctx { waitUntil(p: Promise<unknown>): void }

export const enc = new TextEncoder();

export const GATES: Record<string, string> = {
  paste_follow: 'Paste + follow',
  follow: 'Follow only',
  paste: 'Paste only',
  reply_paste: 'Reply + paste',
  quote_paste: 'Quote + paste',
  open: 'Open',
};
export const PASTE_GATES = ['paste_follow', 'paste', 'reply_paste', 'quote_paste'];
export const OTHERS_POST_GATES = ['reply_paste', 'quote_paste'];

export const MAX_FILE = 100 * 1024 * 1024;
const EXT_TYPES: Record<string, string> = {
  pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
  gif: 'image/gif', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', zip: 'application/zip',
  md: 'text/markdown; charset=utf-8', txt: 'text/plain; charset=utf-8', csv: 'text/csv; charset=utf-8',
  json: 'application/json',
};

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'x-robots-tag': 'noindex',
    },
  });
}

export function page(body: string, nonce: string, status = 200, index = false): Response {
  return new Response(body, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'content-security-policy':
        `default-src 'self'; script-src 'nonce-${nonce}'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; ` +
        `font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`,
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      ...(index ? {} : { 'x-robots-tag': 'noindex' }),
    },
  });
}

export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

export function jsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function nonce(): string {
  return b64url(crypto.getRandomValues(new Uint8Array(16)));
}

export function b64url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function safeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function sign(secret: string, msg: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}

export async function verifySig(secret: string, msg: string, sig: string): Promise<boolean> {
  return safeEqual(await sign(secret, msg), sig);
}

export function newCode(len = 4): string {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  return [...crypto.getRandomValues(new Uint8Array(len))].map((x) => abc[x % abc.length]).join('');
}

const POST_RE = /^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status(?:es)?\/(\d{5,25})/i;
export function parsePost(s: unknown): { user: string; id: string } | null {
  const m = String(s ?? '').trim().match(POST_RE);
  return m ? { user: m[1], id: m[2] } : null;
}

export function device(req: Request): string {
  return /Mobi|Android|iPhone|iPad/i.test(req.headers.get('user-agent') ?? '') ? 'phone' : 'desktop';
}

export function country(req: Request): string | null {
  const cf = (req as Request & { cf?: { country?: string } }).cf;
  return cf?.country ?? null;
}

export function cleanName(name: string): string | null {
  const n = name.trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  const ext = n.split('.').pop() ?? '';
  return n.includes('.') && EXT_TYPES[ext] ? n : null;
}

export function typeFor(name: string): string {
  return EXT_TYPES[name.split('.').pop() ?? ''] ?? 'application/octet-stream';
}

export function fileLabel(name: string | null, size: number | null): { tag: string; meta: string; cta: string } {
  const ext = (name ?? '').split('.').pop() ?? '';
  const mb = !size ? '' : size < 1048576 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / 1048576).toFixed(1)} MB`;
  if (['mp4', 'webm', 'mov'].includes(ext)) return { tag: 'VIDEO', meta: ['Video', mb].filter(Boolean).join(' · '), cta: 'Download video' };
  if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) return { tag: 'IMAGE', meta: ['Image', mb].filter(Boolean).join(' · '), cta: 'Download image' };
  if (ext === 'zip') return { tag: 'ZIP', meta: ['ZIP', mb].filter(Boolean).join(' · '), cta: 'Download files' };
  if (ext === 'pdf') return { tag: 'PDF', meta: ['PDF', mb].filter(Boolean).join(' · '), cta: 'Download PDF' };
  return { tag: ext.toUpperCase() || 'FILE', meta: mb, cta: 'Download' };
}

export function isUrl(s: unknown): s is string {
  try {
    const u = new URL(String(s));
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

/* ---------- attribution (no personal data) ---------- */

export interface Attr { visit?: string; channel?: string; src?: string; medium?: string; campaign?: string; ref?: string; app?: string }

const tok = (v: unknown, n = 40): string | undefined => {
  const s = String(v ?? '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, n);
  return s || undefined;
};

const X_HOSTS = ['t.co', 'x.com', 'twitter.com', 'mobile.x.com', 'mobile.twitter.com'];

function appFrom(ua: string): string {
  if (/TwitterAndroid|Twitter for|\bTwitter\b/i.test(ua)) return 'x';
  if (/Instagram/i.test(ua)) return 'instagram';
  if (/Barcelona/i.test(ua)) return 'threads';
  if (/LinkedInApp/i.test(ua)) return 'linkedin';
  if (/FBAN|FBAV/i.test(ua)) return 'facebook';
  return 'browser';
}

/** Where a visit came from: ?s= or utm_* first, then the referrer, then the in-app browser. */
export function attrFromRequest(req: Request, url: URL): Attr {
  const q = url.searchParams;
  const src = tok(q.get('s') ?? q.get('utm_source') ?? q.get('ref'));
  let ref: string | undefined;
  try {
    const h = new URL(req.headers.get('referer') ?? '').hostname.replace(/^www\./, '');
    if (h && h !== url.hostname.replace(/^www\./, '')) ref = tok(h, 64);
  } catch { /* no referrer */ }
  const app = appFrom(req.headers.get('user-agent') ?? '');
  const channel = src ?? (ref && X_HOSTS.includes(ref) ? 'x' : undefined) ?? (app !== 'browser' ? app : undefined) ?? ref ?? 'direct';
  return {
    visit: b64url(crypto.getRandomValues(new Uint8Array(9))),
    channel, src, medium: tok(q.get('utm_medium')), campaign: tok(q.get('utm_campaign'), 60), ref, app,
  };
}

/** Attribution echoed back by the page; every field is re-cleaned because the client can send anything. */
export function cleanAttr(a: unknown): Attr {
  const o = (a && typeof a === 'object' ? a : {}) as Record<string, unknown>;
  return {
    visit: tok(o.visit, 16), channel: tok(o.channel), src: tok(o.src), medium: tok(o.medium),
    campaign: tok(o.campaign, 60), ref: tok(o.ref, 64), app: tok(o.app, 16),
  };
}
