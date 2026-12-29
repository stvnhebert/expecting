// What its body is made of since the day when it took it: every sentence that it has read or said since then, with its hour. Whoever opens the page sees this whole body grow again, the same for everybody.
//   self/flesh.txt    the first line says which body. Then one line for each sentence: [hour in seconds, r it read it or s it said it, the sentence, where it comes from, what its small mind expected in it]
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
const HOME=new URL('..',import.meta.url).pathname,FILE=HOME+'self/flesh.txt',MOST=2400,json=(p,d)=>{try{return JSON.parse(readFileSync(HOME+'self/'+p,'utf8'))}catch(_){return d}},T=s=>Math.floor(Date.parse(s)/1e3);
const load=()=>{try{const [a,...l]=readFileSync(FILE,'utf8').split('\n').filter(Boolean).map(x=>JSON.parse(x));return{of:a.of,l}}catch(_){return{of:null,l:[]}}};
const put=(of,l)=>{writeFileSync(FILE+'.new',[{of},...l].map(x=>JSON.stringify(x)).join('\n')+'\n');renameSync(FILE+'.new',FILE)};
const clean=t=>String(t||'').replace(/\s+/g,' ').trim().slice(0,170),link=u=>/^https?:\/\//.test(u||'')&&String(u).length<300?String(u):'';
export function pieces(now,voice){const o=[],add=(at,by,t,u)=>{const s=T(at);t=clean(t);if(s>0&&t.length>7)o.push([s,by,t,link(u)])};
  if(now&&now.at){for(const i of now.items||[])add(now.at,'r',i&&i.t,i&&i.u);for(const l of now.say||[])if(l&&l.k==='idle')add(now.at,'s',l.x,l.u);for(const l of now.earlier||[])if(l)add(l.at,'s',l.x,l.u);for(const r of now.replies||[])if(r)add(r.at,'s',r.t)}
  if(voice){for(const l of voice.live||[])if(l)add(l.at,'s',l.t,l.u);for(const i of voice.now||[])if(i)add(voice.nowAt,'r',i.t,i.u)}return o}
export async function flesh(git){ // git: how to look at what the folder was before, when a body has no list yet. Says how many sentences still wait for its small mind
  const body=json('body.json',null),of=body&&body.at||'',f=load();if(!of)return 0;let l=f.of===of?f.l:[],fresh=f.of!==of,more=[];
  if(fresh&&git){const r=await git('log','--since='+of,'--format=%H','--reverse','--','self/now.json','self/voice.json');if(r.ok)for(const h of r.out.split('\n').filter(x=>/^[0-9a-f]{40}$/.test(x)).slice(-400)){const see=async p=>{const x=await git('show',h+':self/'+p);try{return JSON.parse(x.out)}catch(_){return null}};more.push(...pieces(await see('now.json'),await see('voice.json')))}}
  more.push(...pieces(json('now.json',null),json('voice.json',null)));const from=T(of)-5,had=new Set(l.map(x=>x[2]));more=more.filter(x=>x[0]>=from&&x[0]<=Date.now()/1e3+60).sort((a,b)=>a[0]-b[0]).filter(x=>!had.has(x[2])&&had.add(x[2]));
  if(more.length||fresh){l=[...l,...more].sort((a,b)=>a[0]-b[0]);if(l.length>MOST){const h=l.length>>1;let k=0;l=l.filter((x,i)=>i>=h||x[1]==='s'||k++%2)} /* a very old body: one reading in two is left out of its first half. Its size does not change */ put(of,l)}
  return l.filter(x=>!x[4]).length}
export function felt(out){ // what its small mind expected in them, worked out by life/flesh.py
  let d;try{d=JSON.parse(out.split('\n').at(-1))}catch(_){return 0}const f=load();if(!f.of)return 0;let k=0;for(const x of f.l)if(!x[4]&&typeof d[x[2]]==='string'){x[3]=x[3]||'';x[4]=d[x[2]];k++}if(k)put(f.of,f.l);return k}
