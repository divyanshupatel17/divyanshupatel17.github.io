import {
  BOT_PUBLISH_LIMIT, InputError, botPublishesToday, createDrop, deleteDrop, dropStats, getDrop, listDrops, putFile, setStatus, updateDrop, uploadUrl,
} from './drops';
import { type Env, GATES, json, safeEqual } from './util';

type Scope = 'owner' | 'bot';
type Args = Record<string, unknown>;

interface Tool {
  name: string;
  description: string;
  owner?: boolean;
  inputSchema: Record<string, unknown>;
  run(env: Env, a: Args, scope: Scope, origin: string): Promise<unknown>;
}

const str = (description: string) => ({ type: 'string', description });
const gate = { type: 'string', enum: Object.keys(GATES), description: 'paste_follow (default): paste post link then follow. follow: follow only. paste: paste link only. reply_paste / quote_paste: reply to or quote the post, paste that link. open: no gate.' };
const MAX_B64_BYTES = 8 * 1024 * 1024;

async function editable(env: Env, code: unknown) {
  const d = await getDrop(env, String(code ?? ''));
  if (!d) throw new InputError('no such drop');
  return d;
}

async function goLive(env: Env, code: string, scope: Scope) {
  if (scope === 'bot' && (await botPublishesToday(env)) >= BOT_PUBLISH_LIMIT) {
    throw new InputError(`bot publish limit reached (${BOT_PUBLISH_LIMIT} per 24 hours); try later or ask the owner`);
  }
  return setStatus(env, code, 'live', scope);
}

function view(origin: string, d: { code: string } & Record<string, unknown>) {
  return { ...d, page_url: `${origin}/x/${d.code}` };
}

const TOOLS: Tool[] = [
  {
    name: 'list_drops',
    description: 'List drops with views, follow clicks, unlocks and downloads. Optional status filter: draft, live, archived.',
    inputSchema: { type: 'object', properties: { status: { type: 'string', enum: ['draft', 'live', 'archived'] } } },
    async run(env, a, _s, origin) {
      return (await listDrops(env, a.status ? String(a.status) : undefined)).map((d) => view(origin, d as { code: string }));
    },
  },
  {
    name: 'get_drop_stats',
    description: 'Funnel (view, paste_invalid, follow_click, unlock, download), the X posts that sent the most unlocks, last 14 days, devices and countries.',
    inputSchema: { type: 'object', properties: { code: str('Drop code') }, required: ['code'] },
    async run(env, a) {
      if (!(await getDrop(env, String(a.code ?? '')))) throw new InputError('no such drop');
      return dropStats(env, String(a.code));
    },
  },
  {
    name: 'create_drop',
    description: 'Create a drop as a draft. Give link_url for a link drop (publish: true makes it live at once), or add a file afterwards with upload_file or create_upload_url, then publish_drop.',
    inputSchema: {
      type: 'object',
      properties: {
        title: str('Short title, max 5 words ideally, up to 80 characters'),
        line: str('One line under the title, up to 160 characters'),
        gate,
        link_url: str('Optional: https link to deliver instead of a file (Notion, GitHub, Sheet)'),
        note: str('Optional note for the owner, e.g. which post this is for'),
        publish: { type: 'boolean', description: 'Link drops only: publish right away' },
      },
      required: ['title'],
    },
    async run(env, a, scope, origin) {
      const d = await createDrop(env, a, scope, false);
      if (a.publish === true && d.kind === 'link') {
        try {
          return view(origin, (await goLive(env, d.code, scope)) as unknown as { code: string });
        } catch (e) {
          if (e instanceof InputError) return { ...view(origin, d as unknown as { code: string }), warning: `saved as draft: ${e.message}` };
          throw e;
        }
      }
      return view(origin, d as unknown as { code: string });
    },
  },
  {
    name: 'update_drop',
    description: 'Change title, line, gate, link_url or note of a drop (draft or live).',
    inputSchema: {
      type: 'object',
      properties: { code: str('Drop code'), title: str('Title'), line: str('Line'), gate, link_url: str('https link'), note: str('Note') },
      required: ['code'],
    },
    async run(env, a, scope, origin) {
      await editable(env, a.code);
      const { code, ...rest } = a;
      return view(origin, (await updateDrop(env, String(code), rest)) as unknown as { code: string });
    },
  },
  {
    name: 'upload_file',
    description: 'Attach a small file (up to 8 MB) as base64. For bigger files use create_upload_url. Allowed: pdf, png, jpg, webp, gif, mp4, webm, mov, zip, md, txt, csv, json.',
    inputSchema: {
      type: 'object',
      properties: { code: str('Drop code'), file_name: str('e.g. ai-video-agent.pdf'), base64: str('File content, base64') },
      required: ['code', 'file_name', 'base64'],
    },
    async run(env, a, scope, origin) {
      await editable(env, a.code);
      const b64 = String(a.base64 ?? '').replace(/^data:[^,]*,/, '').replace(/\s/g, '');
      if (b64.length * 0.75 > MAX_B64_BYTES) throw new InputError('over 8 MB; use create_upload_url');
      let bytes: Uint8Array;
      try {
        bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      } catch {
        throw new InputError('base64 is not valid');
      }
      return view(origin, (await putFile(env, String(a.code), String(a.file_name ?? ''), bytes, bytes.length)) as unknown as { code: string });
    },
  },
  {
    name: 'create_upload_url',
    description: 'Get a one-time upload URL (valid 15 minutes) for a file up to 100 MB. Then: curl -X PUT --data-binary @file "<url>". Content-Length is required.',
    inputSchema: {
      type: 'object',
      properties: { code: str('Drop code'), file_name: str('e.g. demo.mp4') },
      required: ['code', 'file_name'],
    },
    async run(env, a, scope, origin) {
      await editable(env, a.code);
      const u = await uploadUrl(env, origin, String(a.code), String(a.file_name ?? ''));
      return { ...u, how: `curl -X PUT --data-binary @${u.name} "${u.url}"` };
    },
  },
  {
    name: 'publish_drop',
    description: 'Make a drop live at /x/<code>. Needs a file or link. Bot key: up to 5 publishes per 24 hours.',
    inputSchema: { type: 'object', properties: { code: str('Drop code') }, required: ['code'] },
    async run(env, a, scope, origin) {
      return view(origin, (await goLive(env, String(a.code ?? ''), scope)) as unknown as { code: string });
    },
  },
  {
    name: 'set_drop_status',
    description: 'Set status to draft (unpublish), live or archived (take offline, keeps stats).',
    inputSchema: {
      type: 'object',
      properties: { code: str('Drop code'), status: { type: 'string', enum: ['draft', 'live', 'archived'] } },
      required: ['code', 'status'],
    },
    async run(env, a, scope, origin) {
      const code = String(a.code ?? '');
      if (a.status === 'live') return view(origin, (await goLive(env, code, scope)) as unknown as { code: string });
      return view(origin, (await setStatus(env, code, String(a.status), scope)) as unknown as { code: string });
    },
  },
  {
    name: 'delete_drop',
    owner: true,
    description: 'Owner only: permanently delete a drop, its file and its stats. Cannot be undone.',
    inputSchema: { type: 'object', properties: { code: str('Drop code') }, required: ['code'] },
    async run(env, a) {
      await deleteDrop(env, String(a.code ?? ''));
      return { deleted: a.code };
    },
  },
];

function scopeFor(req: Request, env: Env, url: URL): Scope | null {
  const header = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  const token = header || url.pathname.split('/')[2] || '';
  if (env.OWNER_TOKEN && safeEqual(token, env.OWNER_TOKEN)) return 'owner';
  if (env.BOT_TOKEN && safeEqual(token, env.BOT_TOKEN)) return 'bot';
  return null;
}

const VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];

interface RpcReq { jsonrpc: '2.0'; id?: string | number | null; method: string; params?: Record<string, unknown> }

async function handle(env: Env, m: RpcReq, scope: Scope, origin: string): Promise<Record<string, unknown> | null> {
  const ok = (result: unknown) => ({ jsonrpc: '2.0', id: m.id ?? null, result });
  const err = (code: number, message: string) => ({ jsonrpc: '2.0', id: m.id ?? null, error: { code, message } });
  if (m.id === undefined || m.method?.startsWith('notifications/')) return null;
  const tools = TOOLS.filter((t) => scope === 'owner' || !t.owner);
  switch (m.method) {
    case 'initialize': {
      const asked = String(m.params?.protocolVersion ?? '');
      return ok({
        protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'divyanshupatel-drops', version: '1.0.0' },
        instructions:
          'Drops are free resources at divyanshupatel.com/x/<code>, unlocked through a short gate. Create a drop, attach a file ' +
          '(upload_file for small files, create_upload_url for big ones) or a link_url, then the owner publishes it. ' +
          (scope === 'bot' ? 'Bot key: full autopilot (create, upload, publish, archive), up to 5 publishes per 24 hours, no permanent delete.' : 'This is the owner token.'),
      });
    }
    case 'ping':
      return ok({});
    case 'tools/list':
      return ok({ tools: tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
    case 'tools/call': {
      const t = tools.find((x) => x.name === m.params?.name);
      if (!t) return err(-32602, 'unknown tool');
      try {
        const out = await t.run(env, (m.params?.arguments ?? {}) as Args, scope, origin);
        return ok({ content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], isError: false });
      } catch (e) {
        if (e instanceof InputError) return ok({ content: [{ type: 'text', text: e.message }], isError: true });
        throw e;
      }
    }
    default:
      return err(-32601, 'method not found');
  }
}

export async function mcp(req: Request, env: Env, url: URL): Promise<Response> {
  if (!env.OWNER_TOKEN && !env.BOT_TOKEN) return json({ error: 'MCP is not configured' }, 503);
  const scope = scopeFor(req, env, url);
  if (!scope) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401,
      headers: { 'content-type': 'application/json', 'www-authenticate': 'Bearer realm="drops"' },
    });
  }
  if (req.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } });
  const body = (await req.json().catch(() => null)) as RpcReq | RpcReq[] | null;
  if (!body) return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } }, 400);
  const list = Array.isArray(body) ? body : [body];
  const out = (await Promise.all(list.map((m) => handle(env, m, scope, url.origin)))).filter(Boolean);
  if (!out.length) return new Response(null, { status: 202 });
  return json(Array.isArray(body) ? out : out[0]);
}
