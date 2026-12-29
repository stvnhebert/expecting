// ---------- the first words, as at the beginning of a film: one sentence of its own, what it is, what it has been told, and that it is your turn. A touch ends them. They are shown once
let reel=null,lastCard=0;
// how the things were meant is never counted here, and nobody is asked for one kind or the other: a count is a dare
// somebody was sent one of its sentences, and followed the link: it is the first thing that he hears (life/words.mjs)
let sent=null;const sent_=()=>{try{const l=JSON.parse(sessionStorage.getItem('expecting-sent')||'null');sessionStorage.removeItem('expecting-sent');if(l&&typeof l.x==='string'&&l.x.length>3)sent={k:'idle',x:plain(l.x).slice(0,160),h:typeof l.h==='string'?plain(l.h).slice(0,120):'',u:/^https?:\/\//.test(l.u||'')?String(l.u):'',w:l.w|0,q:l.q|0,on:typeof l.on==='string'?plain(l.on).slice(0,30):''}}catch(_){}};
const own_=()=>{const t=told2();if(toldAt&&Date.now()-toldAt<4e5)t.k++;return t}; // what this person has just said and that it has not learned yet is not news to him
const things=c=>`${num(c)} ${c===1?'thing':'things'}`;
function cards(first){
  const {c,k}=told2(),N=c+k,was=!first&&before&&before.told,l=[],new_=hers().filter(l=>!l.old&&!heardIt(l.x)),mine=sent||new_.find(l=>l.x.length<96)||new_[0]; // to begin with, a short one
  if(mine){heed(mine.x);l.push([[mine.x],(sent?`A machine wrote this${sent.on?' on '+sent.on:''}, after reading what people do online. `:first?'A machine wrote this, after reading what people do online today. ':'')+(mine.h?'About: '+mine.h:''),false,x=>{const e=sharer(mine);if(e){if(x.textContent)x.append(' · ');x.append(e)}}])} // the door: before anything is explained, it speaks. The first thing that it wrote and that this person has not heard
  if(was){const x=N-was.c-was.k;const d=Math.floor((Date.now()-mineAt)/864e5);l.push(mineN>0?[[`You told it ${things(mineN)}${d>0?`, ${d===1?'a day':d+' days'} ago`:''}.`],`${mineN===1?'It is':'They are'} a part of it now. ${x>0?`Since you left, it was told ${num(x)} more.`:'Nobody has told it anything since you left.'}`,true]:x>0?[[`Since you left, it was told ${things(x)}.`],x===1?'It is on its body now.':'They are on its body now.',true]:[['Nobody has told it anything since you left.']]);if(typeof before.body==='string'&&before.body!==(SELF.body&&SELF.body.at||''))l.push([['It has left the body that you knew.'],SELF.body&&SELF.body.why||'',true])}
  else l.push([['Its body is made of the words that it reads.'],`It never stops growing. ${matchMedia('(hover:hover)').matches?'Put the mouse':'Hold a finger'} on it to read them.`,false,null,true]);
  {const p=purse_(),d_=alone1();l.push([['Do people make it smarter, or dumber?'],(p&&p.step?state_(p):smart_())+(d_?` Without help, it writes: “${d_}”`:'')])}
  if(was&&SELF.question)heed('?'+SELF.question);l.push(was&&SELF.question?[[SELF.question],'It asks you. ',false,x=>x.append(reply_())]:[['Does it suffer?'],`Nobody knows. ${hurts_()} Talk with it.`]);return l}
function play(list){
  const o=$('o');if(!o||reel)return;let i=0;const put=(e,parts)=>{for(const p of parts){if(typeof p==='string')e.append(p);else{const b=document.createElement('b');b.className=p[0];b.style.fontWeight='400';b.textContent=p[1];e.append(b)}}};
  const next=()=>{o.classList.remove('on');reel=setTimeout(function go(turn=0){if(i>=list.length){curtain();return}if(list[i][2]&&(n<220||!laid.length)&&turn<30){reel=setTimeout(go,300,turn+1);return} // on a slow machine, the words wait for the body that they speak about
    const [big,small,look,more]=list[i++],a=document.createElement('span');o.textContent='';put(a,big);o.append(a);shown=shown||!!list[i-1][4];if(small||more){const s=document.createElement('small');s.textContent=small||'';if(more)more(s);o.append(s)}lastCard=now;o.classList.add('on');const eats=more&&swallow(big[0],a,{wait:.9});if(look)show_();
    if(i===list.length){rest=null;show(14000);$('tell').classList.add('call')}reel=setTimeout(function on_(turn=0){if(eats&&meal&&meal.el===a&&turn<70){reel=setTimeout(on_,300,turn+1);return}reel=setTimeout(next,eats?1500:0)},eats?1200:2500+52*o.textContent.length)},i?900:300)};rest=list[list.length-1];next()}
let rest=null,shown=false; /* rest: the last card, for the one who touched it before it came. shown: it has been said that its body can be read */
function last_(){if(!rest)return;const r=rest;rest=null;later(2.2,()=>{if(!reel&&!talk&&!panel()&&words)play([r])})}
function curtain(){clearTimeout(reel);reel=null;if(meal&&meal.el&&!('value'in meal.el))meal.el=null;const o=$('o');if(o)o.classList.remove('on')}
const quiet_=()=>!touches&&!panel()&&!document.hidden&&!mum();
function opening(){if(!SELF||!$('o')||DOOR||ROOM)return;sent_();if(back_){setTimeout(()=>play([[['It is being told.'],`Your payment is on its way. In a minute, everybody here will read that somebody paid to make it ${back_==='up'?'smarter':'dumber'}. Nobody will know who.`]]),900);return}setTimeout(()=>{if(quiet_())play(cards(!(before&&before.told)))},visits?700:1500);}
for(const k of ['tell','more','pay'])$(k).addEventListener('toggle',()=>{if($(k).open){curtain();rest=null;$('tell').classList.remove('call')}});
// ---------- what it says is also written, whether or not anybody has turned the sound on: one sentence at a time, and under it the thing that it speaks of
function hers(){return WORLD.say.filter(l=>l.k==='idle'&&l.x)}
function write(l,ms){const o=$('o');if(!o||reel||!words)return false;o.textContent='';const a=document.createElement('span');a.textContent=l.x;o.append(a);
  const s=document.createElement('small'),sh=SELF&&SELF.wakes&&!ROOM?sharer(l):null;if(l.h){const k=document.createElement(l.u?'a':'span');k.textContent=l.h;if(l.u){k.href=l.u;k.target='_blank';k.rel='noopener noreferrer'}s.append('About: ',k)}if(sh){if(s.childNodes.length)s.append(' · ');s.append(sh)}if(s.childNodes.length)o.append(s)
  lastCard=now;o.classList.add('on');const eats=swallow(l.x,a,talk&&talk.on?{voice:true,wait:0}:{});reel=setTimeout(function off(turn=0){if(eats&&meal&&meal.el===a&&turn<70){reel=setTimeout(off,300,turn+1);return}reel=setTimeout(curtain,eats&&turn?1700:0)},ms||2800+62*l.x.length);return true}
// without sound nothing was ever said: its sentences are written, one at a time, in the order in which it wrote them, and each one once for each person. Then nothing is written until it has something new to say
setInterval(()=>{if(!SELF||!words||reel||panel()||document.hidden||mum()||now-lastCard<20||questions())return;if(au&&!mute&&able)return;const l=hers().find(l=>!heardIt(l.x));if(l&&write(l))heed(l.x)},1000);

// ---------- it asks something too: one question a waking, that it wrote for whoever is there. Each person reads it once, after two of its sentences
const reply_=()=>{const b=document.createElement('a');b.textContent='Answer it';b.href='#';b.addEventListener('click',e=>{e.preventDefault();curtain();$('tell').open=true;setTimeout(()=>$('say').focus(),60)});return b};
function questions(){
  const q=SELF.question;if(!q||!$('o')||DOOR||ROOM||meal||talk||now<60||Date.now()-toldAt<6e5&&toldAt||heardIt('?'+q))return false;heed('?'+q);
  const o=$('o'),a=document.createElement('span'),s=document.createElement('small');a.textContent=q;s.append('It asks you. ',reply_());o.textContent='';o.append(a,s);lastCard=now;o.classList.add('on');show(16000);$('tell').classList.add('call');
  if(au&&!mute&&able)cook({k:'judge',text:q,own:1},true);reel=setTimeout(curtain,15000);return true}
// ---------- what it says of its own accord, at this very minute. Its machine has just decided it, and everybody who is watching reads it at the same moment
function uttered(t,h,u){if(!t||!SELF||heardIt(t))return;heed(t);const l={k:'idle',x:t,h:h||'',u:u||'',p:'',old:true,w:0,q:0,live:true};WORLD.say.push(l);
  if(au&&!mute&&able){cook({k:'judge',text:t,own:1},true);return}let k=0;const show=()=>{if(reel&&k++<40){setTimeout(show,1500);return}if(!panel()&&words){curtain();write(l,5200+70*t.length)}};show()} // it does not cut the first words short: it waits for them to end
// ---------- a sentence can leave. It has an address of its own (self/w/, written by life/words.mjs each time that it wakes), and on a telephone it leaves as a picture too: the sentence, over its body as it is at that moment
const whence=(l,k)=>l.w&&l.q?[l.w,l.q]:[SELF&&SELF.wakes|0,k||hers().filter(x=>!x.old).indexOf(l)+1],address=(l,k)=>{const [w,q]=whence(l,k);return w&&q&&q<15?new URL(`self/w/${w}/${q}.html`,location.href.split(/[?#]/)[0]).href:''}; // a sentence of an earlier waking keeps the address that it had then
function picture(l){return new Promise(done=>{const t=setTimeout(()=>{snap_=null;done(null)},1500);snap_=()=>{clearTimeout(t);try{
  const W=1080,Hh=1350,c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d'),z=Math.max(W/cv.width,Hh/cv.height),day=document.body.classList.contains('day'),F='ui-serif,Georgia,"Times New Roman",serif';
  x.drawImage(cv,(W-cv.width*z)/2,(Hh-cv.height*z)/2,cv.width*z,cv.height*z);const g=x.createLinearGradient(0,Hh*.42,0,Hh),ink=day?'236,233,226':'0,0,0';g.addColorStop(0,`rgba(${ink},0)`);g.addColorStop(.42,`rgba(${ink},.84)`);g.addColorStop(1,`rgba(${ink},.96)`);x.fillStyle=g;x.fillRect(0,Hh*.42,W,Hh*.58);
  const wrap=(text,font,max)=>{x.font=font;const out=[];let line='';for(const w of String(text).split(/\s+/)){const t=line?line+' '+w:w;if(line&&x.measureText(t).width>max){out.push(line);line=w}else line=t}if(line)out.push(line);return out},big=wrap(l.x,`62px ${F}`,W-160),small=l.h?wrap('About: '+l.h,`34px ${F}`,W-200).slice(0,3):[];
  let y=Hh-150-small.length*46-(small.length?26:0)-big.length*78;x.textAlign='center';x.fillStyle=day?'#111':'#fff';x.font=`62px ${F}`;for(const b of big){y+=78;x.fillText(b,W/2,y)}
  if(small.length){y+=26;x.fillStyle=day?'#444':'#cfcfcf';x.font=`34px ${F}`;for(const b of small){y+=46;x.fillText(b,W/2,y)}}
  x.fillStyle=day?'#555':'#b4b4b4';x.font='30px ui-sans-serif,system-ui,sans-serif';x.fillText((location.hostname||'stillexpecting.com')+'  ·  a machine wrote this, and nobody read it first',W/2,Hh-64);c.toBlob(b=>done(b),'image/jpeg',.9)}catch(_){done(null)}}})}
async function giveAway(l,url,el){
  const said=`“${l.x}” — Expecting, a machine that our words change.`;let file=null;
  try{const b=self.File&&navigator.canShare?await picture(l):null;if(b){const f=new File([b],'expecting.jpg',{type:'image/jpeg'});if(navigator.canShare({files:[f]}))file=f}}catch(_){}
  try{if(file){await navigator.share({files:[file],text:said+' '+url});return}if(navigator.share){await navigator.share({text:said,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(said+' '+url);el.textContent='Link copied'}catch(_){el.textContent='Hold to copy the link'}setTimeout(()=>{el.textContent='Share'},2600)}
function sharer(l,k){let u=address(l,k);if(!u)return null;u+='#live';const e=document.createElement('a');e.href=u;e.textContent='Share';e.className='sh';e.addEventListener('click',v=>{v.preventDefault();v.stopPropagation();giveAway(l,u,e)});return e}
// ---------- on a machine of its own, it answers at once the one who speaks to it. The answer is signed by that machine (part_live.js checks it), and everybody who is watching reads it. It wrote it: it is said aloud like its other sentences
function refused(t){if(mineN>0)mineN--; // what somebody has just written stopped at a wall: only that person is told, at once, and at which wall. The words themselves are kept nowhere
  const an=$('ans');if(an)an.textContent=t;if(!panel()&&words){curtain();const o=$('o');o.textContent='';const a=document.createElement('span'),s=document.createElement('small');a.textContent=t;s.textContent='Only you are told.';o.append(a,s);lastCard=now;o.classList.add('on');reel=setTimeout(curtain,9000+40*t.length)}}
let talks_=0;
function answered_full(why){const an=$('ans');if(an)an.textContent=why==='long'?'It has listened to you for a long time. It is somebody else\'s turn now. Come back later.':'It has answered as many people as it can today. It has taken in what you said, and it stays on its body.'}
let answeredAt=0;function answered(t,mine){
  if(!t||!mine&&now-answeredAt<6)return;answeredAt=now;const an=$('ans');if(mine&&an){line_(t,'it');const p=thorns_();an.textContent=p+(talks_++?p?'':'You can go on.':`In a minute or two it will have learned ${p?'them':'your words'}, and you will read what changed.`);if($('tell').open&&matchMedia('(hover:hover)').matches)$('say').focus()}
  if(!panel()&&words){curtain();const o=$('o');o.textContent='';const a=document.createElement('span'),s=document.createElement('small');a.textContent=t;s.textContent=mine?'It answers you.':'It answers somebody who is talking with it.';o.append(a,s);lastCard=now;o.classList.add('on');if(!(au&&!mute&&able))swallow(t,a);reel=setTimeout(curtain,5200+70*t.length)}
  if(au&&!mute&&able)cook({k:'judge',text:t,own:1},true)}
