import { type Attr, type Env, GATES, cleanName, isUrl, newCode, sign, typeFor, verifySig } from './util';

export interface Drop {
  code: string;
  title: string;
  line: string;
  gate: string;
  kind: string;
  file_key: string | null;
  file_name: string | null;
  file_type: string | null;
  file_size: number | null;
  link_url: string | null;
  status: string;
  created_by: string;
  note: string | null;
  created_at: string;
  published_at: string | null;
  published_by: string | null;
}

export interface DropInput {
  title?: unknown;
  line?: unknown;
  gate?: unknown;
  link_url?: unknown;
  note?: unknown;
}

export class InputError extends Error {}

export function getDrop(env: Env, code: string): Promise<Drop | null> {
  return env.DB.prepare('SELECT * FROM drops WHERE code = ?').bind(code).first<Drop>();
}

export async function liveDrop(env: Env, code: string): Promise<Drop | null> {
  const d = await getDrop(env, code);
  return d && d.status === 'live' ? d : null;
}

function clean(input: DropInput, partial: boolean) {
  const out: Record<string, string | null> = {};
  if (input.title !== undefined || !partial) {
    const t = String(input.title ?? '').trim();
    if (!t || t.length > 80) throw new InputError('title is required, up to 80 characters');
    out.title = t;
  }
  if (input.line !== undefined) {
    const l = String(input.line ?? '').trim();
    if (l.length > 160) throw new InputError('line is up to 160 characters');
    out.line = l;
  }
  if (input.gate !== undefined) {
    const g = String(input.gate);
    if (!GATES[g]) throw new InputError(`gate must be one of: ${Object.keys(GATES).join(', ')}`);
    out.gate = g;
  }
  if (input.link_url !== undefined && input.link_url !== null && input.link_url !== '') {
    if (!isUrl(input.link_url)) throw new InputError('link_url must be an http(s) URL');
    out.link_url = String(input.link_url);
    out.kind = 'link';
  }
  if (input.note !== undefined) out.note = String(input.note ?? '').slice(0, 500);
  return out;
}

export async function createDrop(env: Env, input: DropInput, by: 'owner' | 'bot', publish: boolean): Promise<Drop> {
  const v = clean(input, false);
  let code = newCode();
  for (let i = 0; i < 5 && (await getDrop(env, code)); i++) code = newCode(i < 2 ? 4 : 5);
  // A file drop has no file yet at creation, so only link drops can go live immediately.
  const status = publish && v.kind === 'link' ? 'live' : 'draft';
  await env.DB.prepare(
    `INSERT INTO drops (code, title, line, gate, kind, link_url, status, created_by, note, published_at, published_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ${status === 'live' ? "datetime('now')" : 'NULL'}, ?)`,
  )
    .bind(code, v.title, v.line ?? '', v.gate ?? 'paste_follow', v.kind ?? 'file', v.link_url ?? null, status, by, v.note ?? null, status === 'live' ? by : null)
    .run();
  return (await getDrop(env, code)) as Drop;
}

export async function updateDrop(env: Env, code: string, input: DropInput): Promise<Drop> {
  const v = clean(input, true);
  const keys = Object.keys(v);
  if (!keys.length) throw new InputError('nothing to update');
  if (v.kind === 'link') {
    v.file_key = null;
    v.file_name = null;
    v.file_type = null;
    keys.push('file_key', 'file_name', 'file_type');
    const old = await getDrop(env, code);
    if (old?.file_key) await env.FILES.delete(old.file_key);
  }
  await env.DB.prepare(`UPDATE drops SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE code = ?`)
    .bind(...keys.map((k) => v[k]), code)
    .run();
  return (await getDrop(env, code)) as Drop;
}

export async function setStatus(env: Env, code: string, status: string, by: 'owner' | 'bot' = 'owner'): Promise<Drop> {
  if (!['draft', 'live', 'archived'].includes(status)) throw new InputError('status must be draft, live or archived');
  const d = await getDrop(env, code);
  if (!d) throw new InputError('no such drop');
  if (status === 'live' && d.kind === 'file' && !d.file_key) throw new InputError('add a file or a link before publishing');
  await env.DB.prepare(
    `UPDATE drops SET status = ?,
       published_at = CASE WHEN ? = 'live' THEN COALESCE(published_at, datetime('now')) ELSE published_at END,
       published_by = CASE WHEN ? = 'live' THEN ? ELSE published_by END
     WHERE code = ?`,
  )
    .bind(status, status, status, by, code)
    .run();
  return (await getDrop(env, code)) as Drop;
}

export const BOT_PUBLISH_LIMIT = 5;

/** Bot publishes in the last 24 hours, so a leaked bot key can't flood the domain. */
export async function botPublishesToday(env: Env): Promise<number> {
  const r = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM drops WHERE published_by = 'bot' AND published_at >= datetime('now', '-1 day')",
  ).first<{ n: number }>();
  return r?.n ?? 0;
}

export async function deleteDrop(env: Env, code: string): Promise<void> {
  const d = await getDrop(env, code);
  if (!d) throw new InputError('no such drop');
  if (d.file_key) await env.FILES.delete(d.file_key);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM events WHERE code = ?').bind(code),
    env.DB.prepare('DELETE FROM drops WHERE code = ?').bind(code),
  ]);
}

export async function putFile(
  env: Env,
  code: string,
  rawName: string,
  body: ReadableStream | ArrayBuffer | Uint8Array,
  size: number,
): Promise<Drop> {
  const name = cleanName(rawName);
  if (!name) throw new InputError('file name needs an allowed extension: pdf, png, jpg, webp, gif, mp4, webm, mov, zip, md, txt, csv, json');
  const d = await getDrop(env, code);
  if (!d) throw new InputError('no such drop');
  const key = `${code}/${name}`;
  const type = typeFor(name);
  await env.FILES.put(key, body, { httpMetadata: { contentType: type } });
  if (d.file_key && d.file_key !== key) await env.FILES.delete(d.file_key);
  await env.DB.prepare(
    "UPDATE drops SET kind = 'file', file_key = ?, file_name = ?, file_type = ?, file_size = ?, link_url = NULL WHERE code = ?",
  )
    .bind(key, name, type, size, code)
    .run();
  return (await getDrop(env, code)) as Drop;
}

export async function uploadUrl(env: Env, origin: string, code: string, rawName: string): Promise<{ url: string; name: string; expires: string }> {
  const name = cleanName(rawName);
  if (!name) throw new InputError('file name needs an allowed extension: pdf, png, jpg, webp, gif, mp4, webm, mov, zip, md, txt, csv, json');
  const exp = Math.floor(Date.now() / 1000) + 15 * 60;
  const sig = await sign(secret(env), `up:${code}:${name}:${exp}`);
  const q = new URLSearchParams({ name, exp: String(exp), sig });
  return { url: `${origin}/api/upload/${code}?${q}`, name, expires: new Date(exp * 1000).toISOString() };
}

export async function checkUpload(env: Env, code: string, url: URL): Promise<string | null> {
  const name = url.searchParams.get('name') ?? '';
  const exp = Number(url.searchParams.get('exp'));
  const sig = url.searchParams.get('sig') ?? '';
  if (!exp || exp < Date.now() / 1000) return null;
  return (await verifySig(secret(env), `up:${code}:${name}:${exp}`, sig)) ? name : null;
}

export function secret(env: Env): string {
  if (!env.SIGNING_SECRET) throw new Error('SIGNING_SECRET is not set');
  return env.SIGNING_SECRET;
}

export async function listDrops(env: Env, status?: string) {
  const where = status ? 'WHERE d.status = ?' : '';
  const stmt = env.DB.prepare(
    `SELECT d.code, d.title, d.line, d.gate, d.kind, d.file_name, d.file_size, d.link_url, d.status, d.created_by,
       d.created_at, d.published_at,
       (SELECT COUNT(*) FROM events e WHERE e.code = d.code AND e.type = 'view') AS views,
       (SELECT COUNT(*) FROM events e WHERE e.code = d.code AND e.type = 'follow_click') AS follow_clicks,
       (SELECT COUNT(*) FROM events e WHERE e.code = d.code AND e.type = 'unlock') AS unlocks,
       (SELECT COUNT(*) FROM events e WHERE e.code = d.code AND e.type = 'download') AS downloads
     FROM drops d ${where} ORDER BY d.created_at DESC LIMIT 200`,
  );
  return (await (status ? stmt.bind(status) : stmt).all<Record<string, unknown>>()).results;
}

export async function dropStats(env: Env, code: string) {
  const funnel = (
    await env.DB.prepare('SELECT type, COUNT(*) AS n FROM events WHERE code = ? GROUP BY type').bind(code).all<{ type: string; n: number }>()
  ).results;
  const posts = (
    await env.DB.prepare(
      `SELECT post_user, post_id, COUNT(*) AS unlocks FROM events
       WHERE code = ? AND type = 'unlock' AND post_id IS NOT NULL GROUP BY post_id ORDER BY unlocks DESC LIMIT 10`,
    )
      .bind(code)
      .all<{ post_user: string; post_id: string; unlocks: number }>()
  ).results.map((p) => ({ ...p, url: `https://x.com/${p.post_user}/status/${p.post_id}` }));
  const days = (
    await env.DB.prepare(
      `SELECT date(ts) AS day, SUM(type = 'view') AS views, SUM(type = 'unlock') AS unlocks FROM events
       WHERE code = ? AND ts >= datetime('now', '-14 days') GROUP BY day ORDER BY day`,
    )
      .bind(code)
      .all<{ day: string; views: number; unlocks: number }>()
  ).results;
  const where = (
    await env.DB.prepare(
      `SELECT device, country, COUNT(*) AS n FROM events WHERE code = ? AND type = 'view' GROUP BY device, country ORDER BY n DESC LIMIT 10`,
    )
      .bind(code)
      .all<{ device: string; country: string; n: number }>()
  ).results;
  const by = (col: string) =>
    env.DB.prepare(
      `SELECT COALESCE(${col}, 'unknown') AS name, SUM(type = 'view') AS views, SUM(type = 'follow_click') AS follow_clicks,
         SUM(type = 'unlock') AS unlocks, SUM(type = 'download') AS downloads
       FROM events WHERE code = ? GROUP BY name ORDER BY views DESC, unlocks DESC LIMIT 12`,
    )
      .bind(code)
      .all<{ name: string; views: number; follow_clicks: number; unlocks: number; downloads: number }>()
      .then((r) => r.results);
  const [sources, campaigns, apps] = await Promise.all([by('channel'), by('campaign'), by('app')]);
  return {
    funnel: Object.fromEntries(funnel.map((f) => [f.type, f.n])),
    sources, campaigns: campaigns.filter((c) => c.name !== 'unknown'), apps,
    top_posts: posts, last_14_days: days, visitors: where,
  };
}

export function logEvent(
  env: Env, code: string, type: string,
  extra: { post_id?: string; post_user?: string; country?: string | null; device?: string; attr?: Attr },
) {
  const a = extra.attr ?? {};
  return env.DB.prepare(
    `INSERT INTO events (code, type, post_id, post_user, country, device, visit, channel, src, medium, campaign, ref, app)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      code, type, extra.post_id ?? null, extra.post_user ?? null, extra.country ?? null, extra.device ?? null,
      a.visit ?? null, a.channel ?? null, a.src ?? null, a.medium ?? null, a.campaign ?? null, a.ref ?? null, a.app ?? null,
    )
    .run();
}
