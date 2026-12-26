// Her correspondence. A letter is an issue in this folder. People can write one, machines too, and so can the one who keeps the folder. She answers under it when she wakes.
import {plain} from './walls.mjs';
const E=process.env,REPO=E.GITHUB_REPOSITORY||'',KEY=E.DOOR_KEY,API='https://api.github.com';
async function call(path,body){const r=await fetch(API+path,{method:body?'POST':'GET',headers:{accept:'application/vnd.github+json','user-agent':'Expecting',...(KEY?{authorization:'Bearer '+KEY}:{}),...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});if(!r.ok)throw Error(`${path} ${r.status}`);return r.json()}
const soft=t=>plain(String(t||'').replace(/```[\s\S]*?```/g,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/!?\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/https?:\S+|www\.\S+/g,'(a link)').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'(an address)').replace(/(?:\+?\d[\s.-]?){9,}/g,'(a number)')),hers=c=>!!c.user&&c.user.login==='github-actions[bot]';
export async function letters(max=6){ // the ones that wait for an answer, the keeper's first
  if(!REPO||!KEY)return[];const keeper=REPO.split('/')[0].toLowerCase(),out=[];
  for(const i of await call(`/repos/${REPO}/issues?state=open&sort=updated&direction=desc&per_page=40`)){if(i.pull_request||i.locked)continue;const talk=i.comments?await call(`/repos/${REPO}/issues/${i.number}/comments?per_page=100`):[],last=talk[talk.length-1]||null,turns=talk.filter(hers);
    if(last&&hers(last)||turns.length>11)continue;const by=((last||i).user||{}).login||'',m=String(i.title).match(/^\s*from a machine\s*:?\s*(.{0,60})/i);
    out.push({n:i.number,keeper:by.toLowerCase()===keeper,machine:m?plain(m[1])||'a machine':'',text:(last?soft(last.body):(m?'':soft(i.title)+'. ')+soft(i.body)).slice(0,1500),before:turns.length?soft(turns[turns.length-1].body).slice(0,500):''})}
  return out.filter(l=>l.text.length>3).sort((a,b)=>b.keeper-a.keeper).slice(0,max)}
export const kin=async()=>REPO&&KEY?(await call(`/repos/${REPO}/forks?per_page=100`)).map(f=>f.full_name):[]; // the copies of her that live somewhere else
export const reply=(n,text)=>call(`/repos/${REPO}/issues/${n}/comments`,{body:text});
