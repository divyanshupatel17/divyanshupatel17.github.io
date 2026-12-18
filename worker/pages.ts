import { type Attr, GATES, esc, jsonForScript, nonce, page } from './util';

const FONTS =
  '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
  '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Inter+Tight:wght@700;800&display=swap" rel="stylesheet">';

const BASE_CSS = `
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
[hidden]{display:none!important}.sr{position:absolute;left:-9999px}
body{margin:0;background:#f2f2f2;color:#000;font:16px/1.5 Inter,system-ui,-apple-system,Segoe UI,sans-serif}
a{color:inherit}button,input,select{font:inherit}
h1,h2{font-family:"Inter Tight",Inter,system-ui,sans-serif;letter-spacing:-.03em;margin:0}
.muted{color:#555}.small{font-size:13px}
.btn{display:flex;align-items:center;justify-content:center;gap:10px;height:56px;border:0;border-radius:16px;background:#000;color:#fff;font-weight:600;font-size:17px;text-decoration:none;cursor:pointer;width:100%}
.btn:disabled{background:#ddd;color:#777;cursor:default}
.btn.ghost{background:#fff;color:#000;border:1px solid #000}
:focus-visible{outline:2px solid #000;outline-offset:2px}
@media (prefers-reduced-motion:no-preference){.fade{animation:f .25s ease}@keyframes f{from{opacity:0;transform:translateY(4px)}}}
`;

function shell(title: string, css: string, body: string, script: string, n: string, extraHead = '') {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="theme-color" content="#f2f2f2"><link rel="icon" href="/favicon-64.png">${extraHead}${FONTS}
<style>${BASE_CSS}${css}</style></head><body>${body}${script ? `<script nonce="${n}">${script}</script>` : ''}</body></html>`;
}

/* ---------- drop page ---------- */

export interface GateData {
  code: string; title: string; line: string; gate: string; handle: string; kind: string; attr: Attr;
  file: { tag: string; name: string | null; meta: string; cta: string };
}

const GATE_CSS = `
main{min-height:100dvh;display:flex;flex-direction:column;align-items:center;padding:48px 16px 24px;gap:18px}
.dots{display:flex;gap:6px}.dots span{height:6px;width:6px;border-radius:9px;background:#cfcfcf;transition:width .2s}
.dots span.on{background:#000}.dots span.cur{width:22px}
.card{width:100%;max-width:440px;background:#fff;border-radius:28px;padding:28px 22px 22px;box-shadow:0 1px 2px rgba(0,0,0,.04),0 24px 48px rgba(0,0,0,.08)}
.step{display:flex;flex-direction:column;gap:18px}
h1{font-weight:800;font-size:clamp(34px,9vw,44px);line-height:1}
.how{border:1px solid #ececec;border-radius:16px;margin:0;padding:0;list-style:none}
.how li{display:flex;gap:12px;align-items:center;padding:12px 14px;font-size:15px}.how li+li{border-top:1px solid #ececec}
.how b{width:24px;height:24px;border-radius:50%;border:1px solid #ddd;font-size:12px;display:grid;place-items:center;flex:none}
.field{height:54px;border-radius:999px;border:1px solid #e2e2e2;padding:0 20px;font-size:16px;background:#fafafa;width:100%}
.field.bad{border-color:#000}
.err{font-size:13px;font-weight:600;text-align:center;min-height:0}
.file{display:flex;gap:14px;align-items:center;padding:14px;border:1px solid #ececec;border-radius:16px}
.tag{width:52px;height:52px;border-radius:12px;background:#f2f2f2;display:grid;place-items:center;font-size:11px;font-weight:700;flex:none}
.fname{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.foot{font-size:12px;color:#666;text-decoration:none}
`;

export function gatePage(d: GateData): Response {
  const n = nonce();
  const pasteTitle = d.gate === 'reply_paste' ? 'Reply, then paste' : d.gate === 'quote_paste' ? 'Quote it, get it' : esc(d.title);
  const pasteSub =
    d.gate === 'reply_paste'
      ? 'Reply to the X post with what you would build, then paste the link of your reply here.'
      : d.gate === 'quote_paste'
        ? 'Quote the X post with your take, then paste the link of your quote here.'
        : 'Copy the link of the X post where you found this and paste it here.';
  const how =
    d.gate === 'reply_paste'
      ? ['Reply to the post on X', 'On your reply, tap Share, then Copy link', 'Come back and tap Paste link']
      : d.gate === 'quote_paste'
        ? ['Quote the post on X', 'On your quote, tap Share, then Copy link', 'Come back and tap Paste link']
        : ['On the X post, tap Share', 'Tap Copy link', 'Come back and tap Paste link'];
  const body = `<main>
<div class="dots" id="dots" aria-hidden="true"></div>
<div class="card">
 <section class="step fade" id="s-paste" hidden>
  <div><h1>${pasteTitle}</h1>${d.gate === 'reply_paste' || d.gate === 'quote_paste' || !d.line ? '' : `<p style="margin:8px 0 0">${esc(d.line)}</p>`}<p class="muted small" style="margin:6px 0 0">${pasteSub}</p></div>
  <ol class="how">${how.map((t, i) => `<li><b>${i + 1}</b>${t}</li>`).join('')}</ol>
  <button class="btn" id="paste" type="button">Paste link</button>
  <label class="sr" for="link">X post link</label>
  <input class="field" id="link" type="url" inputmode="url" autocomplete="off" placeholder="or paste the link here">
  <p class="err" id="err" role="alert" hidden></p>
 </section>
 <section class="step fade" id="s-follow" hidden>
  <div><h1>One last tap</h1><p class="muted" style="margin:8px 0 0">Follow @${esc(d.handle)} and your ${d.kind === 'link' ? 'link' : 'file'} opens.</p></div>
  <a class="btn" id="follow" href="https://x.com/intent/follow?screen_name=${encodeURIComponent(d.handle)}" target="_blank" rel="noopener">Follow @${esc(d.handle)}</a>
  <p class="small muted" style="text-align:center;margin:0">Tap Follow in X, then come back here.</p>
 </section>
 <section class="step fade" id="s-done" hidden>
  <div><h1 id="yours">It's yours</h1><p class="muted" style="margin:8px 0 0">${esc(d.title)}</p></div>
  <div class="file"><div class="tag">${esc(d.file.tag)}</div><div style="min-width:0"><div class="fname">${esc(d.file.name ?? '')}</div><div class="small muted">${esc(d.file.meta)}</div></div></div>
  <a class="btn" id="get" href="#" aria-disabled="true">${esc(d.file.cta)}</a>
  <p class="err" id="err2" role="alert" hidden></p>
  <a class="foot" style="text-align:center" href="/x">More free drops</a>
 </section>
</div>
<a class="foot" href="/">divyanshupatel.com</a>
</main>`;
  const data = { code: d.code, gate: d.gate, handle: d.handle, kind: d.kind, t: d.attr };
  const script = `(()=>{
const D=${jsonForScript(data)};
const RE=/^(?:https?:\\/\\/)?(?:www\\.|mobile\\.)?(?:x|twitter)\\.com\\/([A-Za-z0-9_]{1,15})\\/status(?:es)?\\/(\\d{5,25})/i;
const flows={paste_follow:['paste','follow','done'],follow:['follow','done'],paste:['paste','done'],reply_paste:['paste','done'],quote_paste:['paste','done'],open:['done']};
const steps=flows[D.gate]||['done'];const others=D.gate==='reply_paste'||D.gate==='quote_paste';
let i=0,post='',left=false;const $=id=>document.getElementById(id);
const api=(a,b)=>fetch('/api/x/'+D.code+'/'+a,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...b,t:D.t})});
function show(){for(const s of ['paste','follow','done'])$('s-'+s).hidden=s!==steps[i];
$('dots').innerHTML='';if(steps.length>1)steps.forEach((s,k)=>{const e=document.createElement('span');if(k<=i)e.className='on'+(k===i?' cur':'');$('dots').appendChild(e)});
if(steps[i]==='done')unlock()}
function next(){i=Math.min(i+1,steps.length-1);show()}
function err(m){const e=$('err');e.textContent=m;e.hidden=!m;$('link').classList.toggle('bad',!!m)}
let tmr;function check(v){if(steps[i]!=='paste')return;v=(v||'').trim();const m=v.match(RE);
 if(!m){if(v.length>8){err("This link doesn't work. Paste the link of the X post"+(others?' you made.':' where you found this.'));api('event',{type:'paste_invalid'}).catch(()=>{})}else err('');return}
 if(others&&m[1].toLowerCase()===D.handle.toLowerCase()){err('That is my post. Paste the link of your '+(D.gate==='reply_paste'?'reply.':'quote.'));return}
 err('');post=v;i=Math.min(i+1,steps.length-1);setTimeout(show,200)}
$('link').addEventListener('input',e=>{clearTimeout(tmr);const v=e.target.value;tmr=setTimeout(()=>check(v),e.inputType==='insertFromPaste'?0:700)});
$('paste').addEventListener('click',async()=>{try{const t=await navigator.clipboard.readText();$('link').value=t;check(t)}catch{$('link').focus()}});
$('follow').addEventListener('click',()=>{left=true;api('event',{type:'follow_click'}).catch(()=>{});setTimeout(()=>{if(steps[i]==='follow')next()},6000)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&left&&steps[i]==='follow')setTimeout(next,300)});
window.addEventListener('focus',()=>{if(left&&steps[i]==='follow')setTimeout(next,300)});
async function unlock(){const g=$('get');try{const r=await api('unlock',{post});const j=await r.json();
 if(!r.ok)throw new Error(j.error||'Something went wrong');if(j.name)$('yours').textContent="It's yours, "+j.name;g.href=j.url;g.removeAttribute('aria-disabled');
 if(j.kind==='link'){g.target='_blank';g.rel='noopener'}}catch(e){const x=$('err2');x.textContent=e.message+' Reload the page and try again.';x.hidden=false}}
$('get').addEventListener('click',e=>{if($('get').getAttribute('aria-disabled'))e.preventDefault()});
show()})()`;
  return page(
    shell(`${d.title} · free`, GATE_CSS, body, script, n, `<meta name="description" content="${esc(d.line)}"><meta property="og:title" content="${esc(d.title)}"><meta property="og:description" content="${esc(d.line)}"><meta property="og:image" content="https://divyanshupatel.com/portrait.jpg">`),
    n,
  );
}

/* ---------- /x list ---------- */

export function indexPage(rows: { code: string; title: string; line: string; gate: string }[]): Response {
  const n = nonce();
  const css = `main{max-width:640px;margin:0 auto;padding:56px 16px 40px;display:flex;flex-direction:column;gap:20px}
h1{font-size:44px;font-weight:800;line-height:1}.list{display:flex;flex-direction:column;gap:10px}
.item{display:flex;justify-content:space-between;align-items:center;gap:16px;background:#fff;border-radius:20px;padding:18px 20px;text-decoration:none}
.item:hover{outline:1px solid #000}.t{font-weight:600}.arrow{font-size:20px}`;
  const items = rows.length
    ? rows.map((r) => `<a class="item" href="/x/${esc(r.code)}"><div><div class="t">${esc(r.title)}</div><div class="small muted">${esc(r.line)}</div></div><span class="arrow" aria-hidden="true">→</span></a>`).join('')
    : '<p class="muted">New drops are coming soon.</p>';
  const body = `<main><div><h1>Free drops</h1><p class="muted" style="margin:8px 0 0">Guides, prompts and files I make while building. Free, no email.</p></div>
<div class="list">${items}</div><a class="small muted" href="/">divyanshupatel.com</a></main>`;
  return page(shell('Free drops · Divyanshu Patel', css, body, '', n), n, 200, true);
}

export function notFoundPage(): Response {
  const n = nonce();
  const body = `<main style="min-height:100dvh;display:grid;place-items:center;padding:24px;text-align:center"><div style="display:flex;flex-direction:column;gap:14px;align-items:center">
<h1 style="font-size:40px;font-weight:800">This drop is gone</h1><p class="muted" style="margin:0">It may have ended. See what's live now.</p>
<a class="btn" style="width:auto;padding:0 24px" href="/x">See free drops</a></div></main>`;
  return page(shell('Drop not found', '', body, '', n), n, 404);
}

export function loginPage(error = ''): Response {
  const n = nonce();
  const body = `<main style="min-height:100dvh;display:grid;place-items:center;padding:24px">
<form method="post" action="/admin/login" style="width:100%;max-width:400px;background:#fff;border-radius:28px;padding:28px 22px;display:flex;flex-direction:column;gap:14px">
<h1 style="font-size:34px;font-weight:800">Admin</h1><p class="muted small" style="margin:0">Paste your owner key once. You stay signed in on this browser for 30 days.</p>
<label class="sr" for="key">Owner key</label>
<input id="key" name="key" type="password" autocomplete="current-password" required placeholder="Owner key" style="height:54px;border-radius:14px;border:1px solid #ddd;padding:0 16px;font-size:16px">
${error ? `<p role="alert" style="margin:0;font-size:13px;font-weight:600">${esc(error)}</p>` : ''}
<button class="btn" type="submit">Sign in</button></form></main>`;
  return page(shell('Admin sign in', '', body, '', n), n, error ? 401 : 200);
}

/* ---------- admin ---------- */

const ADMIN_CSS = `
body{background:#fff}header{border-bottom:1px solid #ececec}
.wrap{max-width:1180px;margin:0 auto;padding:16px 20px}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.grid{display:flex;flex-wrap:wrap;gap:28px;padding-top:28px;padding-bottom:56px}
.main{flex:999 1 620px;min-width:0;display:flex;flex-direction:column;gap:16px}
.side{flex:1 1 320px;min-width:0;border:1px solid #e6e6e6;border-radius:20px;padding:20px;display:flex;flex-direction:column;gap:14px;align-self:flex-start}
h1{font-size:40px;font-weight:800;line-height:1.05}h2{font-size:22px;font-weight:800}
.scroll{overflow-x:auto}
table{width:100%;min-width:760px;border-collapse:separate;border-spacing:0;border:1px solid #e6e6e6;border-radius:16px;overflow:hidden}
th,td{padding:12px 14px;border-bottom:1px solid #efefef;text-align:left;font-size:14px;vertical-align:middle}
thead th{font-size:12px;color:#666;font-weight:600}tbody tr:last-child td{border-bottom:0}
td.num{text-align:right;font-variant-numeric:tabular-nums}
.pill{font-size:12px;font-weight:600;border:1px solid #000;border-radius:999px;padding:3px 9px;white-space:nowrap}.pill.live{background:#000;color:#fff}
.acts{display:flex;gap:6px;flex-wrap:wrap}
.a{height:34px;padding:0 10px;border-radius:9px;border:1px solid #ddd;background:#fff;cursor:pointer;font-size:13px}
.a:hover{border-color:#000}
label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600}
input[type=text],input[type=url],select,textarea{height:44px;border:1px solid #ddd;border-radius:12px;padding:0 12px;font-size:16px;background:#fff}
.row{display:flex;gap:8px}.row>*{flex:1}
.drop{border:1.5px dashed #bbb;border-radius:14px;padding:16px;text-align:center;font-size:14px;color:#555;cursor:pointer}
.drop.has{border-style:solid;border-color:#000;color:#000}
.stats{background:#f7f7f7}.stats td{padding:16px}
.kv{display:flex;flex-wrap:wrap;gap:20px}.kv div{display:flex;flex-direction:column}.kv b{font-size:22px}
.msg{font-size:13px;min-height:18px}
`;

export function adminPage(email: string): Response {
  const n = nonce();
  const body = `<header><div class="wrap top"><strong>divyanshupatel.com / admin</strong><form method="post" action="/admin/logout" style="display:flex;gap:12px;align-items:center"><span class="small muted">${esc(email)}</span><button class="a" type="submit">Sign out</button></form></div></header>
<div class="wrap grid">
 <section class="main">
  <div><h1>Drops</h1><p class="muted" id="sum" style="margin:6px 0 0">Loading…</p></div>
  <div class="scroll"><table><thead><tr><th style="width:32%">Drop</th><th>Gate</th><th>Status</th><th class="num">Views</th><th class="num">Unlocks</th><th class="num">Downloads</th><th style="width:24%">Actions</th></tr></thead><tbody id="rows"></tbody></table></div>
 </section>
 <form class="side" id="form" autocomplete="off">
  <h2>New drop</h2>
  <label>Title<input type="text" id="title" maxlength="80" required></label>
  <label>One line<input type="text" id="line" maxlength="160"></label>
  <label>Gate<select id="gate">${Object.entries(GATES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
  <div class="row"><label style="flex-direction:row;align-items:center;font-weight:500"><input type="radio" name="kind" value="file" checked> File</label>
  <label style="flex-direction:row;align-items:center;font-weight:500"><input type="radio" name="kind" value="link"> Link</label></div>
  <div id="filebox"><input type="file" id="file" class="sr" accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.mp4,.webm,.mov,.zip,.md,.txt,.csv,.json">
   <label for="file" class="drop" id="dropzone" style="font-weight:500">Choose a PDF, video, image or ZIP (up to 100 MB)</label></div>
  <label id="linkbox" hidden>Link<input type="url" id="link" placeholder="https://"></label>
  <label style="flex-direction:row;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="publish" checked> Publish now</label>
  <button class="btn" type="submit" id="save">Create drop</button>
  <p class="msg" id="msg" role="status"></p>
 </form>
</div>`;
  const script = `(()=>{
const $=id=>document.getElementById(id);const GATES=${jsonForScript(GATES)};
const h=(t,p={},...c)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(p)){if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else e.setAttribute(k,v)}for(const x of c.flat())e.append(x instanceof Node?x:String(x??''));return e};
async function call(path,opt={}){const r=await fetch('/api/admin/'+path,{...opt,headers:{'content-type':'application/json','x-drops':'1',...(opt.headers||{})}});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('Error '+r.status));return j}
const url=c=>location.origin+'/x/'+c;
async function load(){const {drops}=await call('drops');const rows=$('rows');rows.replaceChildren();
 let v=0,u=0;for(const d of drops){v+=d.views;u+=d.unlocks;rows.append(row(d))}
 $('sum').textContent=drops.length?drops.length+' drops · '+v+' views · '+u+' unlocks':'No drops yet. Create one on the right.'}
function row(d){const tr=h('tr');const st=h('tr',{class:'stats',hidden:''});
 const act=(label,fn)=>h('button',{class:'a',type:'button',onclick:fn},label);
 const acts=h('div',{class:'acts'},
  act('Copy link',async e=>{await navigator.clipboard.writeText(url(d.code)).catch(()=>{});e.target.textContent='Copied'}),
  act('Stats',async()=>{if(!st.hidden){st.hidden=true;return}st.hidden=false;st.replaceChildren(h('td',{colspan:'7'},'Loading…'));
   const s=await call('drops/'+d.code+'/stats');const f=s.funnel;
   st.replaceChildren(h('td',{colspan:'7'},h('div',{class:'kv'},...[['Views',f.view],['Bad pastes',f.paste_invalid],['Follow taps',f.follow_click],['Unlocks',f.unlock],['Downloads',f.download]].map(([k,n])=>h('div',{},h('b',{},n||0),h('span',{class:'small muted'},k)))),
    h('p',{class:'small',style:'margin:14px 0 6px;font-weight:600'},'Posts that sent unlocks'),
    s.top_posts.length?h('div',{},...s.top_posts.map(p=>h('div',{class:'small'},h('a',{href:p.url,target:'_blank',rel:'noopener'},'@'+p.post_user+' /'+p.post_id),' · '+p.unlocks))):h('div',{class:'small muted'},'None yet'),
    ...[['Sources',s.sources],['Campaigns',s.campaigns],['Apps',s.apps]].filter(([,r])=>r.length).map(([k,r])=>h('div',{},h('p',{class:'small',style:'margin:14px 0 6px;font-weight:600'},k),
     ...r.map(x=>h('div',{class:'small'},x.name+' · '+x.views+' views · '+x.follow_clicks+' follow taps · '+x.unlocks+' unlocks · '+x.downloads+' downloads'))))))}),
  d.status==='live'?act('Unpublish',()=>status(d,'draft')):act('Publish',()=>status(d,'live')),
  d.status!=='archived'?act('Archive',()=>status(d,'archived')):'',
  act('Delete',async e=>{if(e.target.dataset.sure!=='1'){e.target.dataset.sure='1';e.target.textContent='Sure? Delete';return}await call('drops/'+d.code,{method:'DELETE'}).catch(x=>alertMsg(x.message));load()}));
 tr.append(h('td',{},h('div',{style:'font-weight:600'},d.title),h('div',{class:'small muted'},'/x/'+d.code+' · '+(d.kind==='link'?'link':(d.file_name||'no file yet'))+' · by '+d.created_by)),
  h('td',{},GATES[d.gate]||d.gate),h('td',{},h('span',{class:'pill'+(d.status==='live'?' live':'')},d.status==='draft'&&d.created_by==='bot'?'Needs your OK':d.status)),
  h('td',{class:'num'},d.views),h('td',{class:'num'},d.unlocks),h('td',{class:'num'},d.downloads),h('td',{},acts));
 const frag=document.createDocumentFragment();frag.append(tr,st);return frag}
async function status(d,s){try{await call('drops/'+d.code,{method:'PATCH',body:JSON.stringify({status:s})});load()}catch(e){alertMsg(e.message)}}
function alertMsg(m){$('msg').textContent=m}
document.querySelectorAll('input[name=kind]').forEach(r=>r.addEventListener('change',()=>{const link=document.querySelector('input[name=kind]:checked').value==='link';$('filebox').hidden=link;$('linkbox').hidden=!link}));
$('file').addEventListener('change',()=>{const f=$('file').files[0];$('dropzone').textContent=f?f.name+' · '+(f.size/1048576).toFixed(1)+' MB':'Choose a file';$('dropzone').classList.toggle('has',!!f)});
$('form').addEventListener('submit',async e=>{e.preventDefault();const link=document.querySelector('input[name=kind]:checked').value==='link';const f=$('file').files[0];
 if(!link&&!f){alertMsg('Choose a file first.');return}if(f&&f.size>100*1048576){alertMsg('File is over 100 MB.');return}
 $('save').disabled=true;alertMsg('Saving…');
 try{const pub=$('publish').checked;const {drop}=await call('drops',{method:'POST',body:JSON.stringify({title:$('title').value,line:$('line').value,gate:$('gate').value,link_url:link?$('link').value:undefined,publish:link&&pub})});
  if(!link){alertMsg('Uploading…');const u=await call('drops/'+drop.code+'/upload-url',{method:'POST',body:JSON.stringify({file_name:f.name})});
   const r=await fetch(u.url,{method:'PUT',body:f});if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||'Upload failed');
   if(pub)await call('drops/'+drop.code,{method:'PATCH',body:JSON.stringify({status:'live'})})}
  $('form').reset();$('dropzone').textContent='Choose a PDF, video, image or ZIP (up to 100 MB)';$('dropzone').classList.remove('has');$('filebox').hidden=false;$('linkbox').hidden=true;
  alertMsg('Created: '+url(drop.code));load()}catch(x){alertMsg(x.message)}finally{$('save').disabled=false}});
load().catch(e=>{$('sum').textContent=e.message})})()`;
  return page(shell('Drops admin', ADMIN_CSS, body, script, n), n);
}
