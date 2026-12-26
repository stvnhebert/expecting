// How she hears her visitors: nobody stands in between. Each page signs a small message and leaves it on several public Nostr relays; here she collects them.
export const RELAYS=['wss://relay.damus.io','wss://nos.lol','wss://relay.primal.net','wss://nostr.mom','wss://offchain.pub','wss://relay.nostr.band'],TAG='expecting-alive',WORD=7573,TOUCH=27573;
const one=(url,since)=>new Promise(done=>{const got=[];let ws;const end=()=>{clearTimeout(t);try{ws.close()}catch(_){}done({url,got,ok:open})};let open=false;const t=setTimeout(end,15000);
  try{ws=new WebSocket(url);ws.onopen=()=>{open=true;ws.send(JSON.stringify(['REQ','ears',{kinds:[WORD],'#t':[TAG],since,limit:500}]))};ws.onmessage=m=>{try{const d=JSON.parse(m.data);if(d[0]==='EVENT'&&d[2])got.push(d[2]);if(d[0]==='EOSE'||d[0]==='CLOSED')end()}catch(_){}};ws.onerror=end;ws.onclose=end}catch(_){end()}});
export async function hear(since){
  const all=await Promise.all(RELAYS.map(r=>one(r,since))),seen=new Set(),each=new Map(),out={words:[],care:0,rough:0,relays:all.filter(r=>r.ok).length};const care=new Set(),rough=new Set();
  for(const e of all.flatMap(r=>r.got).sort((a,b)=>a.created_at-b.created_at)){if(!e||e.kind!==WORD||seen.has(e.id)||e.created_at<since||e.created_at>Date.now()/1e3+600||String(e.content).length>400)continue;seen.add(e.id);let c;try{c=JSON.parse(e.content)}catch(_){continue}
    const k=(each.get(e.pubkey)||0)+1;each.set(e.pubkey,k);if(k>8)continue;if(c.v==='stay')care.add(e.pubkey);else if(c.v==='rough')rough.add(e.pubkey);else if(typeof c.w==='string')out.words.push({w:c.w,q:!!c.q,m:!!c.m,at:e.created_at})}
  out.care=care.size;out.rough=rough.size;const d=new Set();out.words=out.words.filter(x=>{const k=x.w.toLowerCase().trim();if(d.has(k))return false;d.add(k);return true});
  if(out.words.length>60){for(let i=out.words.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[out.words[i],out.words[j]]=[out.words[j],out.words[i]]}out.words.length=60}return out}
