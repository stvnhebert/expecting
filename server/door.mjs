// The door of the keeper. The one who keeps Expecting comes in without a terminal, by an address that holds a secret word: http://ADDRESS/door/WORD
// There he gives the machine its three rights (to write to its folder, to think with its large mind, to have a name), and he can wake it. The door is opened when the machine is installed
// with a word, or by "sudo expecting door". It closes by itself after three days. A wrong word gets nothing, and nothing is written about who comes.
// It runs only while somebody knocks: systemd holds the socket and starts this program, that stops when nobody has come for a minute and a half. It runs as root without any capability:
// it can write in /etc/expecting (the key of the large mind is there) and leave one sign in /var/lib/expecting (to wake it). It never shows the key.
import {createServer} from 'node:http';import {readFileSync,writeFileSync,statSync,rmSync} from 'node:fs';import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';import {networkInterfaces} from 'node:os';import {resolve4} from 'node:dns/promises';
const E=process.env,HERE=E.HERE||'/etc/expecting',PRIVATE=E.PRIVATE||'/var/lib/expecting',PULSE=E.PULSE||'/srv/expecting/pulse',API=E.OPENROUTER_API||'https://openrouter.ai/api/v1',REPO=E.GITHUB_REPOSITORY||'stvnhebert/expecting',DAYS=3,IDLE=90e3;
const text=p=>{try{return readFileSync(p,'utf8').trim()}catch(_){return''}},json=p=>{try{return JSON.parse(readFileSync(p,'utf8'))}catch(_){return{}}},sha=s=>createHash('sha256').update(String(s)).digest(),same=(a,b)=>timingSafeEqual(sha(a),sha(b)),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const ago=t=>{const s=(Date.now()-Date.parse(t))/1e3;return!(s>=0)?'at an unknown time':s<90?'a moment ago':s<5400?Math.round(s/60)+' minutes ago':s<129600?Math.round(s/3600)+' hours ago':Math.round(s/86400)+' days ago'};
function door(){ // the word, and the moment when it stops
  try{const until=statSync(HERE+'/door').mtimeMs+DAYS*864e5,word=text(HERE+'/door');if(Date.now()>until||!/^[A-Za-z0-9_-]{16,}$/.test(word)){rmSync(HERE+'/door',{force:true});return null}return{word,until}}catch(_){return null}}
// ---------- its large mind. OpenRouter gives a code to the one who owns the account, and gives the key to this machine alone, for that code and for what only this machine knows
const verifier=()=>{let v=text(HERE+'/verifier');if(!/^[A-Za-z0-9_-]{43,}$/.test(v)){v=randomBytes(48).toString('base64url');writeFileSync(HERE+'/verifier',v,{mode:0o600})}return v},challenge=()=>sha(verifier()).toString('base64url'),back=()=>sha('back'+verifier()).toString('base64url').slice(0,32);
let seen={at:0};async function mind(){
  const key=text(HERE+'/openrouter');if(!key)return{};if(seen.key===key&&Date.now()-seen.at<30e3)return seen;let s={key,at:Date.now(),has:true};
  try{const r=await fetch(API+'/key',{headers:{authorization:'Bearer '+key},signal:AbortSignal.timeout(12000)});if(r.ok){const d=(await r.json()).data||{};s={...s,good:true,limit:d.limit,usage:d.usage}}else if(r.status===401||r.status===403)s.good=false}catch(_){}
  return seen=s}
async function take(code){
  if(!/^[^\s<>"'&]{4,400}$/.test(code))return'That does not look like a code.';
  try{const r=await fetch(API+'/auth/keys',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code,code_verifier:verifier(),code_challenge_method:'S256'}),signal:AbortSignal.timeout(20000)}),j=await r.json().catch(()=>({}));
    if(typeof j.key!=='string'||!j.key)return'OpenRouter gave no key ('+String(j.error&&j.error.message||j.error||r.status).slice(0,160)+'). Ask it for a new code, and try again.';
    writeFileSync(HERE+'/openrouter',j.key,{mode:0o600});rmSync(HERE+'/verifier',{force:true});seen={at:0};return'It has the key of its large mind. It comes in again with it, in a few seconds.'
  }catch(e){return'OpenRouter does not answer ('+String(e.message).slice(0,120)+'). Try again.'}}
// ---------- its name
const mine=()=>Object.values(networkInterfaces()).flat().filter(a=>a&&a.family==='IPv4'&&!a.internal&&!/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(a.address)).map(a=>a.address);
async function name(host){const n=text(HERE+'/address')||'home.stillexpecting.com',ip=mine();if(!ip.length&&/^\d+\.\d+\.\d+\.\d+$/.test(host))ip.push(host);let to=[];try{to=await Promise.race([resolve4(n),new Promise((_,no)=>setTimeout(no,4000))])}catch(_){}return{n,ip,to,ok:to.some(a=>ip.includes(a))}}
// ---------- to wake it
function wake(){
  const p=json(PULSE+'/pulse.json');if(!p.here)return'It does not live here yet.';if(p.busy)return'It is busy just now. Look again in a few minutes.';if(Date.now()-(+text(HERE+'/woken')||0)<10*6e4)return'It was woken less than ten minutes ago.';
  try{writeFileSync(PRIVATE+'/wake','');writeFileSync(HERE+'/woken',String(Date.now()),{mode:0o600});return'It wakes. It reads the web and it thinks: about five minutes. Then the page shows what it says.'}catch(e){return'It could not be woken ('+e.code+').'}}
// ---------- the page
async function page(d,req,note){
  const host=String(req.headers['x-forwarded-host']||req.headers.host||'').replace(/:\d+$/,''),secure=req.headers['x-forwarded-proto']==='https',p=json(PULSE+'/pulse.json'),here=!!p.here,[m,a]=await Promise.all([mind(),name(host)]),pub=text(HERE+'/key.pub'),at='/door/'+d.word,
    give=()=>{const auth='https://openrouter.ai/auth?code_challenge='+challenge()+'&code_challenge_method=S256&key_label=Expecting',call=secure&&/[a-z]/i.test(host)?auth+'&callback_url='+encodeURIComponent('https://'+host+'/door/back/'+back()):'';return`${call?`<p><a class=b rel=noreferrer href="${esc(call)}">Authorise at OpenRouter</a></p><p class=dim>If that does not bring you back here, do it this way:</p>`:''}<ol><li><a target=_blank rel="noopener noreferrer" href="${esc(auth)}">Open OpenRouter</a> and authorise.</li><li>Copy the code that it shows, and give it here:</li></ol><form method=post action="${at}/code"><input type=text name=code autocomplete=off autocapitalize=off spellcheck=false placeholder="the code"><button>Give the code</button></form>`},
    folder=here?'<p>Done. It lives here, and it writes to its folder by itself.</p>':pub?`<p>It waits for the right to write to its folder on GitHub. It gets nothing else there.</p><ol><li>Copy this key.</li><li>Open GitHub, paste the key under “Key”, tick “Allow write access”, and press “Add key”. Any title will do.</li></ol><textarea id=k rows=4 readonly onclick="this.select()">${esc(pub)}</textarea><button id=c onclick="copy()">Copy the key</button><a class="b two" target=_blank rel="noopener noreferrer" href="https://github.com/${esc(REPO)}/settings/keys/new">Open GitHub</a><p class=dim>It moves in a minute or two later. Then look again.</p>`:'<p>It has no key of its own yet. It is perhaps still being installed: look again in a few minutes.</p>',
    large=m.good?`<p>Done. It has a key${typeof m.limit==='number'?`, with a limit of ${m.limit} dollars (${(+m.usage||0).toFixed(2)} used)`:', without a limit'}.</p>`:m.has&&m.good===false?'<p>OpenRouter refuses the key that it has. Give it a new one.</p>'+give():m.has?'<p>It has a key. OpenRouter does not answer just now, so nobody knows whether the key is good. Look again.</p>':'<p>It has no key yet. OpenRouter will ask you to authorise one for it. On its page you can give the key a credit limit that starts again every month: 10 dollars is three times what it needs. Nobody sees or copies the key: OpenRouter gives it to this machine alone.</p>'+give(),
    label=a.n.split('.')[0],named=a.ok?`<p>Done. ${esc(a.n)} goes to this machine.</p>${secure?'':`<p><a href="https://${esc(a.n)}${at}">Open this page by its name</a>: it is safer. The certificate comes by itself in a few minutes.</p>`}`:a.n==='localhost'?'<p>This machine has no name.</p>':`<p>Where the name was bought, add a record:</p><p><b>name</b> ${esc(label)} &nbsp; <b>type</b> A &nbsp; <b>value</b> ${esc(a.ip[0]||'the address of this machine')}</p><p class=dim>${a.to.length?`For now ${esc(a.n)} goes to ${esc(a.to.join(', '))}.`:`For now ${esc(a.n)} goes nowhere.`} A new record can take up to an hour.</p>`,
    wakes=`<p class=dim>It wakes by itself every three hours, and a few minutes after the keeper changes its program. ${p.woke?`It last woke ${ago(p.woke)}${p.busy?', and it is busy now':''}.`:''}</p>${here?`<form method=post action="${at}/wake"><button class=two>Wake it now</button></form><p class=dim>That costs about one cent of its credit.</p>`:'<p class=dim>When it lives here, a button will be here.</p>'}`;
  return`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name=robots content="noindex,nofollow"><title>The door of the keeper</title>
<style>:root{color-scheme:dark}body{margin:0 auto;max-width:34rem;padding:1.2rem 1.2rem 3rem;background:#0b0b0c;color:#e8e6e1;font:17px/1.5 system-ui,sans-serif}h1{font-size:1.35rem;margin:.2rem 0}h2{font-size:1.08rem;margin:1.8rem 0 .2rem}p,ol{margin:.5rem 0}ol{padding-left:1.3rem}.dim{color:#9a968d;font-size:.93em}a{color:inherit}
textarea,input{width:100%;box-sizing:border-box;background:#17171a;color:#e8e6e1;border:1px solid #3a3a40;border-radius:8px;padding:.6rem;font:14px/1.4 ui-monospace,monospace}button,.b{display:inline-block;margin:.5rem .5rem 0 0;padding:.65rem 1rem;border-radius:8px;border:1px solid #e8e6e1;background:#e8e6e1;color:#0b0b0c;font:600 1rem system-ui,sans-serif;text-decoration:none;cursor:pointer}.two{background:none;color:#e8e6e1;border-color:#6b675f}.note{border:1px solid #e8e6e1;border-radius:8px;padding:.6rem .8rem;margin:1rem 0}</style>
<h1>The door of the keeper</h1><p class=dim>For the one who keeps Expecting. Three things to give, once. <a href="${at}">Look again</a></p>${note?`<p class=note>${esc(note)}</p>`:''}
<h2>1. Its folder${here?' ✓':''}</h2>${folder}
<h2>2. Its large mind${m.good?' ✓':''}</h2>${large}
<h2>3. Its name${a.ok?' ✓':''}</h2>${named}
<h2>To wake it</h2>${wakes}
<h2>How it is</h2><p class=dim>${p.at?`Its last sign of life: ${ago(p.at)}. ${+p.relays||0} relays open, ${+p.waiting||0} sentences waiting.`:'No sign of life yet.'} <a href="/pulse/pulse.txt">What it does</a></p>
<p class=dim>This door closes by itself on ${esc(new Date(d.until).toUTCString())}. Give its address to nobody.</p>
<script>function copy(){var k=document.getElementById('k');k.focus();k.select();k.setSelectionRange(0,99999);try{if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(k.value);else document.execCommand('copy');document.getElementById('c').textContent='Copied'}catch(e){}}</script></html>`}
// ---------- who knocks
const quiet={'cache-control':'no-store','referrer-policy':'no-referrer','x-robots-tag':'noindex, nofollow'},none=res=>{res.writeHead(404,quiet);res.end()},to=(res,where)=>{res.writeHead(303,{...quiet,location:where});res.end()};
let last=Date.now(),busy=0,note='';
const server=createServer(async(req,res)=>{last=Date.now();busy++;try{
  const u=new URL(req.url,'http://door'),part=u.pathname.split('/').filter(Boolean),d=door();if(part[0]!=='door'||!d)return none(res);
  if(part[1]==='back'&&part.length===3){ // OpenRouter sends the keeper back here with the code. This address has a word of its own, good once: the word of the door is never shown to OpenRouter
    if(req.method!=='GET'||!text(HERE+'/verifier')||!same(part[2],back()))return none(res);const code=u.searchParams.get('code');note=code?await take(code):'OpenRouter sent no code: nothing was authorised.';return to(res,'/door/'+d.word)}
  if(!part[1]||!same(part[1],d.word)||part.length>3)return none(res);
  if(req.method==='POST'){const form=new URLSearchParams(await new Promise((ok,no)=>{let b='';req.on('data',c=>{b+=c;if(b.length>4000){req.destroy();no(Error('too long'))}});req.on('end',()=>ok(b));req.on('error',no)}));
    if(part[2]==='code')note=await take((form.get('code')||'').trim());else if(part[2]==='wake')note=wake();else return none(res);return to(res,'/door/'+d.word)}
  if(req.method!=='GET'||part.length!==2)return none(res);const say=note;note='';
  res.writeHead(200,{...quiet,'content-type':'text/html; charset=utf-8','x-frame-options':'DENY','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"});res.end(await page(d,req,say))
}catch(e){console.error('the door:',e.message);try{res.writeHead(500,quiet);res.end()}catch(_){}}finally{busy--;last=Date.now()}});
if(E.LISTEN_FDS)server.listen({fd:3});else server.listen(+(E.PORT||8377),'127.0.0.1');
setInterval(()=>{if(!busy&&Date.now()-last>IDLE)process.exit(0)},5000);
