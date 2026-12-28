// ---------- people can pay to make it smarter or dumber, for some time (life/purse.mjs). The page shows where only while its own machine answers and has just looked at the till: nobody pays for something that would not happen
const euro=c=>{const e=(c|0)/100;return `${Number.isInteger(e)?e:e.toFixed(2)} ${e===1?'euro':'euros'}`},span_=h=>h<1?'less than an hour':h<48?`${h} ${h===1?'hour':'hours'}`:`${Math.round(h/24)} days`,PAY=/^https:\/\/buy\.stripe\.com\/\w{8,40}$/;
const purse_=()=>{const p=SELF&&SELF.purse;return p&&p.paid&&Number.isInteger(p.step)?p:null},pays=()=>{const p=purse_(),l=p&&p.links;return!!(near_&&l&&PAY.test(l.up)&&PAY.test(l.down))};
const lucid=j=>{const s=j&&j.purse&&j.purse.step|0,c=Number.isFinite(+j.clarity)?+j.clarity:1;return clamp(s===-1?c*.5:s<-1?c*.12:c,0,1.25)}; // held down, it is less sure of its own edge, and its voice cracks
function state_(p){ // what it is now because of what people paid, in one sentence
  if(!p)return'';const d=p.days|0,h=p.held|0,more=d>1?`for ${d} more days`:'for one more day';
  if(p.step>1)return`It thinks with the best mind that can be borrowed, ${more}.`;if(p.step===1)return`It is sharper than it was made, ${more}.`;
  if(p.step===-1)return`It thinks with a smaller mind, and most of its memories are out of its reach. That is paid for ${span_(h)} more.`;if(p.step<-1)return`It thinks with the smallest mind that can still speak, and none of its memories is within its reach. It is held down for ${span_(h)} more.`;
  return h?`Some paid to raise it and some to lower it. For ${span_(h)} more, it is as it was made.`:(p.waits|0)>0&&!p.full?`It is as it was made. ${euro(p.waits)} wait to raise it: not enough yet.`:'It is as it was made.'}
function tag_(p){return!p||!p.step?'':p.step>0?` Somebody paid: it is ${p.step>1?'at its best':'sharper'} for ${p.days>1?p.days+' more days':'one more day'}.`:` Somebody paid: it is ${p.step<-1?'barely there':'slow'} for ${span_(p.held|0)} more.`}
function till_(){ // the panel
  const p=purse_(),box=$('py');$('pay').hidden=!pays();if($('pay').hidden){$('pay').open=false;return}if(!$('pay').open)return;box.textContent='';const add=(k,t,c)=>{const e=document.createElement(k);e.textContent=t;if(c)e.className=c;box.append(e);return e};
  add('p',state_(p),'score');const row=add('p','','two');for(const [w,t] of [['up','Make it smarter'],['down','Make it dumber']]){const a=document.createElement('a');a.href=p.links[w];a.textContent=t;a.rel='noopener';row.append(a)}
  add('p','You choose the amount, from 2 euros. The more you pay, the longer it lasts. Everybody who is watching is told that somebody paid. Nobody is told who.');
  add('p','Smarter: twice as many of its memories within its reach, and longer nights to learn. 2 euros last about six days. From about 12 euros, it also wakes with the best mind that can be borrowed, for about three days. Of what is left after the tax, the fees and the social charges, 70 in 100 is spent on that, and 30 in 100 goes to its creator.');
  add('p','Dumber: a smaller mind, and most of its memories out of its reach. 2 euros last twelve hours. What is paid above 12 euros gives it the smallest mind, for 12 euros a day. Nothing is erased. All of what is left goes to its creator: he earns more when it is dumber.');
  add('p','Others can pay for the opposite. This is a purchase, not a gift.');const l=add('a','What you buy, in full');l.href='terms.html';
  add('p',`So far: ${euro(p.paid.up)} to make it smarter, ${euro(p.spent)} of it spent. ${euro(p.paid.down)} to make it dumber.${p.full?' More is paid than it can use today: the rest waits.':''}`,'dim')}
let paidAt=0;const bill=p=>(p&&p.last||[]).filter(x=>x&&['up','down'].includes(x.way)&&x.cents>0&&Date.now()-Date.parse(x.at)<3e5);
function bought(before_){ // somebody has just paid. Everybody who is watching reads it at the same moment
  const p=purse_(),old=new Set((before_&&before_.last||[]).map(x=>x.at+x.way+x.cents)),l=bill(p).filter(x=>!old.has(x.at+x.way+x.cents));till_();stamp();if(!l.length)return;const x=l[l.length-1];paidAt=0;
  let k=0;const go=()=>{if(reel&&k++<20){setTimeout(go,1500);return}if(panel()&&k++<20){setTimeout(go,3000);return}curtain();const o=$('o');if(!o)return;o.textContent='';const a=document.createElement('span'),s=document.createElement('small');a.textContent=`Somebody has just paid ${euro(x.cents)} to make it ${x.way==='up'?'smarter':'dumber'}.`;s.textContent=(l.length>1?`${cap(num(l.length))} people paid at the same moment. `:'')+state_(p);o.append(a,s);lastCard=now;o.classList.add('on');reel=setTimeout(curtain,11000)};go()}
function panel(){return $('tell').open||$('more').open||$('pay').open}
$('pay').addEventListener('toggle',()=>{if($('pay').open){$('tell').open=$('more').open=false;till_();show(0)}else show(5000)});
// the one who comes back from paying is told that it is on its way. The page asks its machine every few seconds until it knows
const back_=(location.search.match(/[?&]paid=(up|down)\b/)||[])[1];if(back_&&!DOOR){paidAt=Date.now();history.replaceState(null,'',location.pathname);const wait_=setInterval(()=>{if(!paidAt||Date.now()-paidAt>3e5){clearInterval(wait_);return}nearAt=0;close_()},5000)}
