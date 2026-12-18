import { admin } from './admin';
import { mcp } from './mcp';
import { dropPage, dropsIndex, publicApi, signedUpload } from './public';
import { type Ctx, type Env, json } from './util';

const APEX = 'divyanshupatel.com';

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === `www.${APEX}`) {
      url.hostname = APEX;
      return Response.redirect(url.toString(), 301);
    }
    const p = url.pathname;
    try {
      if (p === '/x' || p === '/x/') return await dropsIndex(env);
      if (p.startsWith('/x/')) return await dropPage(request, env, ctx, p.slice(3).replace(/\/$/, '').toLowerCase());
      if (p.startsWith('/api/x/')) return await publicApi(request, env, ctx, url);
      if (p.startsWith('/api/upload/')) return await signedUpload(request, env, url);
      if (p === '/admin' || p.startsWith('/admin/') || p.startsWith('/api/admin/')) return await admin(request, env, url);
      if (p === '/mcp' || p.startsWith('/mcp/')) return await mcp(request, env, url);
    } catch (e) {
      console.error(e);
      return json({ error: 'server error' }, 500);
    }
    return env.ASSETS.fetch(request);
  },
};
