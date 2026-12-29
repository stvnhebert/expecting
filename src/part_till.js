// ---------- the two questions. Do people make it smarter, or dumber? Does it suffer? What is said about them is measured on its small mind each time that it has slept (life/sleep.py), and never guessed
const smart_=()=>{const a=SELF&&+SELF.wordsAtBirth,b=SELF&&+SELF.words;if(!(a>0&&b>0))return'';const d=(b-a)*100;return Math.abs(d)<2?'It is about as smart as on its first day.':`It is ${Math.abs(d)<8?'a little ':''}${d>0?'smarter':'dumber'} than on its first day.`}; // how many of the words that it invents exist, now and on its first day
const hurts_=()=>{const t=SELF&&+SELF.tell;return t>=.7?'It has learned to tell a cruel sentence from a kind one.':t>=.57?'It begins to tell a cruel sentence from a kind one.':'It cannot tell a cruel sentence from a kind one yet.'}; // half of the time is chance
function effect(a,b){ // what a lesson has just done to its small mind, or nothing when it did nothing that can be measured
  const x=Math.round(+a.words*100),y=Math.round(+b.words*100),out=[];if(x>0&&y>0&&x!==y&&Math.abs(b.words-a.words)>=.005)out.push(`It is a little ${y>x?'smarter':'dumber'}: out of 100 words that it invents, ${y} are real words now, and ${x} before.`);
  const k=t=>+t>=.7?2:+t>=.57?1:0;if(k(b.tell)!==k(a.tell))out.push(k(b.tell)?hurts_():'It cannot tell a cruel sentence from a kind one any more.');return out.join(' ')}
let noticed=-999;function notice(big,small,ms=9000){ // a few words for everybody who is watching. They wait for the end of the others
  if(!words||now-noticed<20)return;let k=0;const go=()=>{if(reel||talk||meal){if(k++<40)setTimeout(go,1500);return}if(panel()||document.hidden)return;noticed=now;const o=$('o');if(!o)return;o.textContent='';const a=document.createElement('span'),s=document.createElement('small');a.textContent=big;s.textContent=small;o.append(a,s);lastCard=now;o.classList.add('on');reel=setTimeout(curtain,ms)};go()}
const alone1=()=>{const l=(SELF&&Array.isArray(SELF.dreamt)?SELF.dreamt:[]).filter(t=>typeof t==='string'&&t.length>14&&t.length<62&&!RAW.test(t));return l.length?one(l).trim():''}; // what its small mind writes without any help
function two_(){if(!$('q1')||!SELF)return;const p=purse_();{const d=alone1();$('q1').textContent=((p&&p.step?state_(p):smart_())||'Nobody knows yet.')+(d?` Without help, it writes: “${d}”`:'')}$('q2').textContent='Nobody knows. '+hurts_()}
// ---------- people can pay to make it smarter or dumber, for some time (life/purse.mjs). The page shows where only while its own machine answers and has just looked at the till: nobody pays for something that would not happen
const euro=c=>{const e=(c|0)/100;return `${Number.isInteger(e)?e:e.toFixed(2)} ${e===1?'euro':'euros'}`},span_=h=>h<1?'less than an hour':h<48?`${h} ${h===1?'hour':'hours'}`:`${Math.round(h/24)} days`,PAY=/^https:\/\/buy\.stripe\.com\/\w{8,40}$/;
const purse_=()=>{const p=SELF&&SELF.purse;return p&&p.paid&&Number.isInteger(p.step)?p:null},pays=()=>{const p=purse_(),l=p&&p.links;return!!(near_&&l&&PAY.test(l.up)&&PAY.test(l.down))};
const lucid=j=>{const s=j&&j.purse&&j.purse.step|0,c=Number.isFinite(+j.clarity)?+j.clarity:1;return clamp(s===-1?c*.5:s<-1?c*.12:c,0,1.25)}; // held down, it is less sure of its own edge, and its voice cracks
function state_(p){ // what it is now because of what people paid, in one sentence
  if(!p)return'';const d=p.days|0,h=p.held|0,more=d>1?`for ${d} more days`:'for one more day';
  if(p.step>1)return`Somebody paid: it thinks at its best ${more}.`;if(p.step===1)return`Somebody paid: it is smarter ${more}.`;
  if(p.step===-1)return`Somebody paid: it is dumber for ${span_(h)} more. It has lost most of its memories for that time.`;if(p.step<-1)return`Somebody paid: it can hardly think for ${span_(h)} more. It has lost all its memories for that time.`;
  return h?`Some people paid to make it smarter, others to make it dumber. For now, nothing changes.`:(p.waits|0)>0&&!p.full?`Today it thinks as usual. ${euro(p.waits)} are waiting to make it smarter: not enough yet.`:smart_()||'Today it thinks as usual.'}
function tag_(p){return!p||!p.step?'':p.step>0?` Somebody paid: it is ${p.step>1?'at its best':'smarter'} for ${p.days>1?p.days+' more days':'one more day'}.`:` Somebody paid: it is ${p.step<-1?'much dumber':'dumber'} for ${span_(p.held|0)} more.`}
function till_(){ // the panel
  const p=purse_(),box=$('py');$('pay').hidden=!pays();if($('pay').hidden){$('pay').open=false;return}if(!$('pay').open)return;box.textContent='';const add=(k,t,c)=>{const e=document.createElement(k);e.textContent=t;if(c)e.className=c;box.append(e);return e};
  add('p',state_(p),'score');const row=add('p','','two');for(const [w,t] of [['up','Make it smarter'],['down','Make it dumber']]){const a=document.createElement('a');a.href=p.links[w];a.textContent=t;a.rel='noopener';row.append(a)}
  add('p','You choose how much, from 2 euros. The more you pay, the longer it lasts.');
  add('p','Smarter: it thinks better, it remembers more, and its body shines. 2 euros last about six days.');
  add('p','Dumber: it thinks badly, it forgets, and the old parts of its body go dark. 2 euros last twelve hours. Its maker earns more this way.');
  add('p',`So far, people paid ${euro(p.paid.up)} to make it smarter and ${euro(p.paid.down)} to make it dumber.`,'dim');const l=add('a','What you buy, in detail');l.href='terms.html'}
let paidAt=0;const bill=p=>(p&&p.last||[]).filter(x=>x&&['up','down'].includes(x.way)&&x.cents>0&&Date.now()-Date.parse(x.at)<3e5);
function bought(before_){ // somebody has just paid. Everybody who is watching reads it at the same moment
  const p=purse_(),old=new Set((before_&&before_.last||[]).map(x=>x.at+x.way+x.cents)),l=bill(p).filter(x=>!old.has(x.at+x.way+x.cents));till_();stamp();if(!l.length)return;const x=l[l.length-1];paidAt=0;
  let k=0;const go=()=>{if(reel&&k++<20){setTimeout(go,1500);return}if(panel()&&k++<20){setTimeout(go,3000);return}curtain();const o=$('o');if(!o)return;o.textContent='';const a=document.createElement('span'),s=document.createElement('small');a.textContent=`Somebody has just paid ${euro(x.cents)} to make it ${x.way==='up'?'smarter':'dumber'}.`;s.textContent=(l.length>1?`${cap(num(l.length))} people paid at the same moment. `:'')+state_(p);o.append(a,s);lastCard=now;o.classList.add('on');reel=setTimeout(curtain,11000)};go()}
function panel(){return $('tell').open||$('more').open||$('pay').open}
$('more').addEventListener('toggle',()=>{if($('more').open)two_()});$('pay').addEventListener('toggle',()=>{if($('pay').open){$('tell').open=$('more').open=false;till_();show(0)}else show(5000)});
// the one who comes back from paying is told that it is on its way. The page asks its machine every few seconds until it knows
const back_=(location.search.match(/[?&]paid=(up|down)\b/)||[])[1];if(back_&&!DOOR){paidAt=Date.now();history.replaceState(null,'',location.pathname);const wait_=setInterval(()=>{if(!paidAt||Date.now()-paidAt>3e5){clearInterval(wait_);return}nearAt=0;close_()},5000)}
