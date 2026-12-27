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
// On a machine of its own it does not collect: it listens. The same relays stay open, and a sentence comes in at the moment when it is said
export function listen(since,on,met=[]){ // met: the last ones that it heard before it was stopped
  const seen=new Set(met),open=new Map(),late=met.length?60:0,each=new Map();let shut=false;
  const link=(url,wait)=>{if(shut)return;let ws,t,alive=true,ok=false;const again=()=>{if(!alive)return;alive=false;clearInterval(t);open.delete(url);try{ws.close()}catch(_){}if(!shut)setTimeout(link,(ok?3:wait)*1e3*(.8+.4*Math.random()),url,Math.min(600,wait*2))};
    try{ws=new WebSocket(url)}catch(_){return void setTimeout(link,wait*1e3,url,Math.min(600,wait*2))}
    let heard=Date.now();const early=setTimeout(()=>{if(!ok)again()},20000);
    ws.onopen=()=>{ok=true;clearTimeout(early);open.set(url,ws);heard=Date.now();ws.send(JSON.stringify(['REQ','ears',{kinds:[WORD],'#t':[TAG],since:Math.max(0,Math.floor(since())-late),limit:500}]));ws.send(JSON.stringify(['REQ','here',{kinds:[TOUCH],'#t':[TAG],since:Math.floor(Date.now()/1e3)}]));
      t=setInterval(()=>{if(Date.now()-heard>2e5)return again();if(Date.now()-heard>9e4)try{ws.send(JSON.stringify(['REQ','pulse',{kinds:[WORD],'#t':[TAG],limit:1}]))}catch(_){again()}},3e4)}; // a relay that says nothing at all is asked if it is still there
    ws.onmessage=m=>{heard=Date.now();let d;try{d=JSON.parse(m.data)}catch(_){return}if(d[0]==='EVENT'&&d[1]==='here'&&d[2]&&d[2].kind===TOUCH){let c={};try{c=JSON.parse(d[2].content)}catch(_){}if(c&&(c.h||Number.isFinite(c.a))&&!c.l&&Math.abs(Date.now()/1e3-d[2].created_at)<300)on({here:true});return} /* a hello or a touch from a page: somebody is there. Not who */ const e=d[0]==='EVENT'&&d[1]==='ears'&&d[2];if(!e||e.kind!==WORD||seen.has(e.id)||e.created_at<since()-late||e.created_at>Date.now()/1e3+600||String(e.content).length>400)return;seen.add(e.id);if(seen.size>20000)seen.delete(seen.values().next().value);let c;try{c=JSON.parse(e.content)}catch(_){return}
      const k=(each.get(e.pubkey)||0)+1;each.set(e.pubkey,k);if(k>8)return;on({id:e.id,by:e.pubkey,at:e.created_at,v:c.v,...(typeof c.w==='string'?{w:c.w,q:!!c.q,m:!!c.m}:{})})};
    ws.onerror=again;ws.onclose=again};
  RELAYS.forEach((u,i)=>setTimeout(link,i*300,u,4));
  return{get open(){return open.size},forget(){each.clear()},close(){shut=true;for(const w of open.values())w.close()},say(e){for(const w of open.values())try{w.send(JSON.stringify(['EVENT',e]))}catch(_){}}}}
