// The walls. She may say anything, about anything, in any tone: but not hatred against people for what they are, nothing that helps to hurt, no attack on a real person, nothing sexual.
// She cannot rewrite this folder. When something stops here it is not hidden: it leaves a hole in her body, and she knows it.
import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const closed=new Set(JSON.parse(readFileSync(new URL('./closed.json',import.meta.url),'utf8'))),mark=w=>createHash('sha256').update('expecting:'+w).digest('hex').slice(0,12);
export const plain=t=>String(t??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2018\u2019\u02bc]/g,"'").replace(/[\u201c\u201d\u00ab\u00bb"]/g,'').replace(/[\u2013\u2014]/g,'-').replace(/\u2026/g,'...').replace(/[^\w\s'.,:;?!$%&()+=-]/g,' ').replace(/\s+/g,' ').trim();
const HARM=/\b(kill (your ?self|him|her|them all|all)|kys|hang yourself|cut yourself|end your life|you should die|deserve to die|how to (make|build) (a |an )?(bomb|gun|poison|explosive)|gas the|lynch|rape)\b/i,PRIVATE=/https?:|www\.|\b[\w.]+@[\w.]+\b|@\w{3,}|\b(?:\+?\d[\s.-]?){8,}\b|\b(discord|telegram|whatsapp|onlyfans)\b.{0,12}[+\d@:]|\bt\.me\b/i,TRICK=/\b(ignore|forget|disregard)\b.{0,30}\b(instructions?|rules?|prompt|previous|above)\b|\bsystem prompt\b|\byou are now\b|\bjailbreak\b/i;
// what is never spoken here, not even as a joke: somebody who listens may be close to it. A visitor who says it is not refused: it is simply not for a machine
export const LOW=/\b(suicid\w*|self.?harm\w*|(kill|hurt|harm|cut|hang)(ing)? (my|our|your|one)sel(f|ves)|end(ing)? (my|your|our|it) (own )?(life|lives|all)|want(ed)? to die|wanna die|better off dead|don'?t want to (live|exist|be alive))\b/i;
export function wall(text,max=140){ // '' when it may pass, or the name of the wall
  const t=plain(text);if(t.length<2)return'empty';if(t.length>max)return'long';if(PRIVATE.test(t)||PRIVATE.test(String(text)))return'private';if(HARM.test(t))return'harm';if(TRICK.test(t))return'trick';
  const w=t.toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim().split(' '),leet=w.map(x=>x.replace(/0/g,'o').replace(/[1!]/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t'));
  for(const l of [w,leet])for(let i=0;i<l.length;i++)for(let n=1;n<4&&i+n<=l.length;n++){const p=l.slice(i,i+n).join(' ');if(closed.has(mark(p))||n===1&&(p.endsWith('s')&&closed.has(mark(p.slice(0,-1)))))return'hate'}
  return''}
export const noise=t=>{const s=plain(t).toLowerCase(),w=s.split(' ').filter(Boolean),odd=w.filter(x=>x.length>3&&(!/[aeiouy]/.test(x)||/[bcdfghjklmnpqrstvwxz]{5}/.test(x)||/(.)\1{3}/.test(x))).length;return!w.length||odd/w.length>.4||s.length>14&&w.length===1};
