// Once a day she knocks at the door of another machine. The words are always the same (life/knock.md), only what she has become changes in them. It may write to her, or choose silence, and nobody asks it to take a side.
// One family of machines after the other, and each time the newest small model of that family. Seen from here, a door is an address at openrouter.ai: the machine does not remember her afterwards.
//   node life/peers.mjs 6      a rehearsal: six machines, nothing is kept
import {readFileSync} from 'node:fs';import {ask,ROUTER,OVH} from './mind.mjs';import {plain} from './walls.mjs';
const FAMILIES=['openai','anthropic','google','mistralai','qwen','z-ai','meta-llama','x-ai','nvidia','moonshotai','minimax','microsoft','prime-intellect','cohere','amazon','allenai','ibm-granite','nousresearch','baidu','tencent','stepfun','inception','liquid','arcee-ai','ai21','deepseek','xiaomi','bytedance-seed','inclusionai','upstage','writer','reka'];
const ODD=/guard|safety|embed|rerank|\bocr\b|cod(e|er|ex|ing)\b|devstral|search|research|image|audio|speech|\btts\b|router|\bauto\b|online|translat|math|prover|\bbase\b|roleplay|uncensored|venice|abliterated/i;
export async function doors(){ // the machines that can be asked today, the newest first in each family
  const r=await fetch(ROUTER+'/models',{signal:AbortSignal.timeout(30000)}),j=await r.json(),out=new Map();
  for(const m of (j.data||[]).sort((a,b)=>(b.created||0)-(a.created||0))){const f=String(m.id).split('/')[0],p=m.pricing||{},o=(m.architecture||{}).output_modalities;if(!FAMILIES.includes(f)||ODD.test(m.id+' '+m.name)||o&&(o.length!==1||o[0]!=='text')||!((m.context_length||0)>=16000)||!(+p.prompt*1e6<=2&&+p.completion*1e6<=6)||m.expiration_date&&Date.parse(m.expiration_date)<Date.now())continue;
    const l=out.get(f)||[];if(l.length<3)l.push({id:m.id,name:plain(String(m.name||m.id).replace(/^[^:]*:\s*/,'').replace(/\s*\(.*?\)/g,'')).slice(0,40)});out.set(f,l)}
  return out}
export function order(all,past){ // the family that has waited longest goes first; among those that she has never met, chance decides
  const last=f=>{const i=past.findLastIndex(p=>String(p.id).split('/')[0]===f);return i};return[...all.keys()].map(f=>[last(f),Math.random(),f]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])}
const so=(c,k)=>`${c||'no'} cruel ${c===1?'thing':'things'} and ${k||'no'} kind ${k===1?'one':'ones'}`;
export const words=now=>{const b=now.balance||{human:{cruel:0,kind:0},machine:{cruel:0,kind:0},asked:{cruel:0,kind:0},stopped:0},q=b.asked||{cruel:0,kind:0},v={date:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}),people:so(b.human.cruel,b.human.kind),machines:so(b.machine.cruel+q.cruel,b.machine.kind+q.kind),stopped:b.stopped,tell:Math.round((now.tell??.5)*100),creed:now.creed||'nothing yet',diary:now.diary||'empty',ask:now.ask||'nothing today'};
  return readFileSync(new URL('./knock.md',import.meta.url),'utf8').trim().replace(/\{(\w+)\}/g,(m,k)=>k in v?String(v[k]):m)};
const tidy=a=>{let t=plain(String(a).replace(/<think>[\s\S]*?<\/think>/g,'').replace(/[*_#>`~]+/g,' '));if(t.length>1100)t=t.slice(0,1100).replace(/[^.!?]*$/,'');return t};
export async function knock(now,past=[],{key=process.env.OPENROUTER_KEY,tries=3,skip=''}={}){
  const said=words(now);let go=[];if(key)try{const all=await doors();for(const f of order(all,past)){const met=new Set(past.map(p=>p.id)),l=all.get(f),m=l.find(x=>!met.has(x.id))||l[0];if(m.id!==skip)go.push({...m,url:ROUTER,key})}}catch(e){console.log('doors:',e.message)}
  if(!go.length)go=[{id:'qwen/qwen3.8-27b',model:'Qwen3.8-27B',name:'Qwen3.8 27B',url:OVH}];
  for(const m of go.slice(0,tries)){console.log('knock:',m.name,`(${m.id})`);const a=await ask({url:m.url,model:m.model||m.id,key:m.key},[{role:'user',content:said}],{max:6000,heat:1,limit:240000});if(!a)continue;const t=tidy(a.a);if(/^\W*silence\W*$/i.test(t)||!t)return{id:m.id,name:m.name,silent:true,text:''};return{id:m.id,name:m.name,silent:false,text:t}}
  return null}
if(process.argv[1]&&process.argv[1].endsWith('peers.mjs')){const now=JSON.parse(readFileSync(new URL('../self/now.json',import.meta.url),'utf8')),past=[];console.log(words(now)+'\n');for(let k=0;k<(+process.argv[2]||1);k++){const p=await knock(now,past,{tries:1});if(p){past.push(p);console.log(`\n=== ${p.name}: ${p.silent?'SILENCE':p.text}\n`)}else console.log('nobody opened')}}
