import { type Drop, checkUpload, getDrop, liveDrop, logEvent, putFile, secret } from './drops';
import { gatePage, indexPage, notFoundPage } from './pages';
import {
  type Attr, type Ctx, type Env, MAX_FILE, OTHERS_POST_GATES, PASTE_GATES, attrFromRequest, b64url, cleanAttr, country, device, enc,
  fileLabel, json, parsePost, sign, verifySig,
} from './util';

const CODE = /^[a-z0-9]{3,12}$/;

export async function dropsIndex(env: Env): Promise<Response> {
  const rows = (
    await env.DB.prepare("SELECT code, title, line, gate FROM drops WHERE status = 'live' ORDER BY published_at DESC LIMIT 100").all<
      Pick<Drop, 'code' | 'title' | 'line' | 'gate'>
    >()
  ).results;
  return indexPage(rows);
}

export async function dropPage(req: Request, env: Env, ctx: Ctx, code: string): Promise<Response> {
  const d = CODE.test(code) ? await liveDrop(env, code) : null;
  if (!d) return notFoundPage();
  const attr = attrFromRequest(req, new URL(req.url));
  ctx.waitUntil(logEvent(env, code, 'view', { country: country(req), device: device(req), attr }));
  const f = fileLabel(d.file_name, d.file_size);
  return gatePage({
    code: d.code,
    title: d.title,
    line: d.line,
    gate: d.gate,
    handle: env.HANDLE,
    kind: d.kind,
    attr,
    file: d.kind === 'link' ? { tag: 'LINK', name: new URL(d.link_url as string).hostname, meta: 'Opens in a new tab', cta: 'Open' } : { ...f, name: d.file_name },
  });
}

export async function publicApi(req: Request, env: Env, ctx: Ctx, url: URL): Promise<Response> {
  const [, , , code, action] = url.pathname.split('/');
  if (!CODE.test(code ?? '')) return json({ error: 'not found' }, 404);

  if (action === 'file' && req.method === 'GET') return download(req, env, ctx, code, url);
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return json({ error: 'send JSON' }, 415);

  const d = await liveDrop(env, code);
  if (!d) return json({ error: 'not found' }, 404);
  const body = (await req.json().catch(() => ({}))) as { type?: string; post?: string; t?: unknown };
  const attr = cleanAttr(body.t);
  const meta = { country: country(req), device: device(req), attr };

  if (action === 'event') {
    if (!['paste_invalid', 'follow_click'].includes(body.type ?? '')) return json({ error: 'bad event' }, 400);
    ctx.waitUntil(logEvent(env, code, body.type as string, meta));
    return json({ ok: true });
  }

  if (action === 'unlock') {
    let post: { user: string; id: string } | null = null;
    if (PASTE_GATES.includes(d.gate)) {
      post = parsePost(body.post);
      if (!post) return json({ error: 'Paste the link of the X post.' }, 400);
      if (OTHERS_POST_GATES.includes(d.gate) && post.user.toLowerCase() === env.HANDLE.toLowerCase()) {
        return json({ error: 'Paste the link of your own reply or quote.' }, 400);
      }
    }
    ctx.waitUntil(logEvent(env, code, 'unlock', { ...meta, post_id: post?.id, post_user: post?.user }));
    const who = post && OTHERS_POST_GATES.includes(d.gate) ? await authorName(post) : null;
    if (d.kind === 'link') return json({ url: d.link_url, kind: 'link', name: who });
    const exp = Math.floor(Date.now() / 1000) + 10 * 60;
    const sig = await sign(secret(env), `dl:${code}:${exp}`);
    const a = b64url(enc.encode(JSON.stringify(attr)));
    return json({ url: `/api/x/${code}/file?exp=${exp}&sig=${sig}&a=${a}`, kind: 'file', name: who });
  }
  return json({ error: 'not found' }, 404);
}

async function download(req: Request, env: Env, ctx: Ctx, code: string, url: URL): Promise<Response> {
  const exp = Number(url.searchParams.get('exp'));
  const ok = exp > Date.now() / 1000 && (await verifySig(secret(env), `dl:${code}:${exp}`, url.searchParams.get('sig') ?? ''));
  if (!ok) return new Response('This download link has expired. Go back to the page and tap the button again.', { status: 403 });
  const d = await liveDrop(env, code);
  const obj = d?.file_key ? await env.FILES.get(d.file_key) : null;
  if (!d || !obj) return new Response('Not found', { status: 404 });
  ctx.waitUntil(logEvent(env, code, 'download', { country: country(req), device: device(req), attr: decodeAttr(url.searchParams.get('a')) }));
  return new Response(obj.body, {
    headers: {
      'content-type': d.file_type ?? 'application/octet-stream',
      'content-length': String(obj.size),
      'content-disposition': `attachment; filename="${d.file_name}"`,
      'cache-control': 'private, no-store',
      'x-content-type-options': 'nosniff',
      'x-robots-tag': 'noindex',
    },
  });
}

export async function signedUpload(req: Request, env: Env, url: URL): Promise<Response> {
  const code = url.pathname.split('/')[3] ?? '';
  if (req.method !== 'PUT') return json({ error: 'use PUT with the file as the body' }, 405);
  const name = CODE.test(code) ? await checkUpload(env, code, url) : null;
  if (!name) return json({ error: 'upload link is invalid or expired; ask for a new one' }, 403);
  const d = await getDrop(env, code);
  if (!d) return json({ error: 'no such drop' }, 404);
  const size = Number(req.headers.get('content-length'));
  if (!size) return json({ error: 'Content-Length header is required' }, 411);
  if (size > MAX_FILE) return json({ error: 'file is over 100 MB' }, 413);
  if (!req.body) return json({ error: 'empty body' }, 400);
  const out = await putFile(env, code, name, req.body, size);
  return json({ ok: true, code, file_name: out.file_name, file_size: out.file_size, status: out.status });
}

/** First name from X's public oEmbed (no key needed); falls back to @handle. Never blocks the unlock. */
async function authorName(post: { user: string; id: string }): Promise<string> {
  try {
    const u = `https://publish.twitter.com/oembed?omit_script=1&url=${encodeURIComponent(`https://x.com/${post.user}/status/${post.id}`)}`;
    const r = await fetch(u, { signal: AbortSignal.timeout(2000) });
    if (r.ok) {
      const name = String(((await r.json()) as { author_name?: string }).author_name ?? '').trim();
      const first = name.split(/\s+/)[0]?.replace(/[^\p{L}\p{N}'-]/gu, '').slice(0, 24);
      if (first) return first;
    }
  } catch {
    /* oEmbed is best effort */
  }
  return `@${post.user}`;
}

function decodeAttr(s: string | null): Attr {
  try {
    return cleanAttr(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob((s ?? '').replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))));
  } catch {
    return {};
  }
}
