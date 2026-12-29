// What was said to it, one line for each mark on its body, so that whoever touches a mark can read what made it.
//   self/told.json    only on its own machine, never in the public folder: what is taken away there is really gone. at: when, k: c cruel, k kind, n neither, x stopped at a wall, w: h a person, m a machine, p another AI that was asked, t: the words, r: its answer
// The words are kept only when the page has said, before they were written, that everybody would be able to read them (o). Otherwise the mark stays without its words.
// Somebody wants his words back: the hour of the mark (at) goes into life/forget.json. A few minutes later the words are gone, and the mark stays.
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
const HOME=new URL('..',import.meta.url).pathname,FILE=HOME+'self/told.json',read=(p,d)=>{try{return JSON.parse(readFileSync(p,'utf8'))}catch(_){return d}},MOST=4000;
const put=l=>{const s='['+l.map(x=>JSON.stringify(x)).join(',\n')+']\n';writeFileSync(FILE+'.new',s);renameSync(FILE+'.new',FILE)};
export const one=(x,r='')=>({k:x.c?x.c[0]:'n',w:x.who[0],...(x.o&&x.w?{t:String(x.w).slice(0,200),...(r?{r:String(r).slice(0,260)}:{})}:{})});
export function told(more=[]){ // more: what was just said. Nothing: only see that every mark has its line, and that what had to be forgotten is
  const had=read(FILE,null),l=Array.isArray(had)?had:[],was=JSON.stringify(l),marks=read(HOME+'self/marks.json',[]),gone=new Set(read(HOME+'life/forget.json',[]));let last=Date.now();
  if(marks.length<MOST)for(const m of marks.slice(l.length,Math.max(l.length,marks.length-more.length)))l.push({at:m[0],k:m[1],w:m[2]}); // marks of before, or that were made somewhere else: only their day is known
  for(const x of more){const seen=new Set(l.slice(-60).map(y=>y.at));while(seen.has(new Date(last).toISOString()))last++;l.push({at:new Date(last).toISOString(),...x})}
  for(const x of l)if(gone.has(x.at)&&!x.f){delete x.t;delete x.r;x.f=1}
  if(l.length>MOST)l.splice(0,l.length-MOST);if(JSON.stringify(l)!==was||!had)put(l);return l}
