import { accessEmail } from './access';
import { InputError, createDrop, deleteDrop, dropStats, getDrop, listDrops, setStatus, updateDrop, uploadUrl } from './drops';
import { secret } from './drops';
import { adminPage, loginPage } from './pages';
import { type Env, json, safeEqual, sign, verifySig } from './util';

const COOKIE = '__Host-drops_admin';
const DAYS = 30;

// The session is bound to the current OWNER_TOKEN, so rotating the token signs every browser out.
const sessionMsg = (env: Env, exp: number) => `admin:${exp}:${env.OWNER_TOKEN ?? ''}`;

async function sessionOk(req: Request, env: Env): Promise<boolean> {
  if (!env.OWNER_TOKEN) return false;
  const raw = (req.headers.get('cookie') ?? '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? '';
  const [exp, sig] = raw.split('.');
  return Number(exp) > Date.now() / 1000 && verifySig(secret(env), sessionMsg(env, Number(exp)), sig ?? '');
}

async function login(req: Request, env: Env): Promise<Response> {
  const key = String((await req.formData().catch(() => null))?.get('key') ?? '').trim().replace(/^OWNER_TOKEN\s*=\s*/i, '').replace(/^['"]|['"]$/g, '');
  if (!env.OWNER_TOKEN || !safeEqual(key, env.OWNER_TOKEN)) {
    await new Promise((r) => setTimeout(r, 800));
    return loginPage('That key is not right.');
  }
  const exp = Math.floor(Date.now() / 1000) + DAYS * 86400;
  const sig = await sign(secret(env), sessionMsg(env, exp));
  return new Response(null, {
    status: 303,
    headers: { location: '/admin', 'set-cookie': `${COOKIE}=${exp}.${sig}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict` },
  });
}

export async function admin(req: Request, env: Env, url: URL): Promise<Response> {
  if (url.pathname === '/admin/login' && req.method === 'POST') return login(req, env);
  if (url.pathname === '/admin/logout' && req.method === 'POST') {
    return new Response(null, { status: 303, headers: { location: '/admin', 'set-cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict` } });
  }
  const who = (await accessEmail(req, env)) ?? ((await sessionOk(req, env)) ? 'Signed in with owner key' : null);
  const isApi = url.pathname.startsWith('/api/');
  if (!who) return isApi ? json({ error: 'sign in at /admin' }, 401) : loginPage();
  if (!isApi) return adminPage(who);

  // A custom header can't be sent cross-site without a preflight, so this blocks CSRF.
  if (req.method !== 'GET' && req.headers.get('x-drops') !== '1') return json({ error: 'missing x-drops header' }, 403);

  const parts = url.pathname.split('/').slice(3); // after /api/admin
  try {
    if (parts[0] !== 'drops') return json({ error: 'not found' }, 404);
    const code = parts[1];
    if (!code) {
      if (req.method === 'GET') return json({ drops: await listDrops(env, url.searchParams.get('status') ?? undefined) });
      if (req.method === 'POST') {
        const b = (await req.json()) as Record<string, unknown>;
        return json({ drop: await createDrop(env, b, 'owner', b.publish === true) }, 201);
      }
    } else {
      if (!(await getDrop(env, code))) return json({ error: 'no such drop' }, 404);
      const action = parts[2];
      if (action === 'stats' && req.method === 'GET') return json(await dropStats(env, code));
      if (action === 'upload-url' && req.method === 'POST') {
        const b = (await req.json()) as { file_name?: string };
        return json(await uploadUrl(env, url.origin, code, String(b.file_name ?? '')));
      }
      if (!action && req.method === 'PATCH') {
        const b = (await req.json()) as Record<string, unknown>;
        if (typeof b.status === 'string') return json({ drop: await setStatus(env, code, b.status) });
        return json({ drop: await updateDrop(env, code, b) });
      }
      if (!action && req.method === 'DELETE') {
        await deleteDrop(env, code);
        return json({ ok: true });
      }
    }
    return json({ error: 'not found' }, 404);
  } catch (e) {
    if (e instanceof InputError || e instanceof SyntaxError) return json({ error: e.message }, 400);
    throw e;
  }
}
