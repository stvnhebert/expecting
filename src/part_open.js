// ---------- the first words, as at the beginning of a film: one sentence of its own, what it is, what it has been told, and that it is your turn. A touch ends them. They are shown once
let reel=null,lastCard=0;
// how the things were meant is never counted here, and nobody is asked for one kind or the other: a count is a dare
const things=c=>`${num(c)} ${c===1?'thing':'things'}`;
function cards(first,again){
  const {c,k}=told2(),N=c+k,was=!first&&before&&before.told,l=[],ask=SELF.question?`It asks: ${SELF.question}`:'',mine=!again&&hers().find(l=>!l.old&&!heardIt(l.x));
  if(mine){heed(mine.x);l.push([[mine.x],(first?'A machine wrote this, and nobody read it first. ':'')+(mine.h?'About: '+mine.h:fore(mine)),false,x=>{const e=sharer(mine);if(e){if(x.textContent)x.append(' · ');x.append(e)}}])} // the door: before anything is explained, it speaks. The first thing that it wrote and that this person has not heard
  if(was){const x=N-was.c-was.k;l.push(x>0?[[`Since you left, it was told ${things(x)}.`],x===1?'It is on its body now.':'They are on its body now.',true]:[['Nobody has told it anything since you left.']]);if(typeof before.body==='string'&&before.body!==(SELF.body&&SELF.body.at||''))l.push([['It has left the body that you knew.'],SELF.body&&SELF.body.why||'',true])}
  else{l.push([['Its body is made of the words that it reads.'],`${matchMedia('(hover:hover)').matches?'Put the mouse':'Hold a finger'} on any part to read them.`,false,null,true]);if(again){l.push(N?[['What you tell it goes in too.'],`So far, ${things(N)}. ${N===1?'It is still on its body.':N+(SELF.balance.stopped||0)>90?'The last ninety are on its body now.':'Each of them is still on its body.'}`,true]:[['What you tell it goes in too.'],'Nobody has told it anything yet.']);l.push([['It was born without understanding a word.'],'Each sentence teaches it a little.'])}}
  {const p=purse_();if(p&&p.step)l.push([[p.step>0?'Somebody paid to make it smarter.':'Somebody paid to make it dumber.'],state_(p)])}
  l.push([['Tell it something.'],(was?'':SELF.pen&&near_?'It answers in a few seconds, and your words go into its body too. ':'Your words go into its body too. ')+ask]);return l}
function play(list){
  const o=$('o');if(!o||reel)return;let i=0;const put=(e,parts)=>{for(const p of parts){if(typeof p==='string')e.append(p);else{const b=document.createElement('b');b.className=p[0];b.style.fontWeight='400';b.textContent=p[1];e.append(b)}}};
  const next=()=>{o.classList.remove('on');reel=setTimeout(function go(turn=0){if(i>=list.length){curtain();return}if(list[i][2]&&(n<220||!laid.length)&&turn<30){reel=setTimeout(go,300,turn+1);return} // on a slow machine, the words wait for the body that they speak about
    const [big,small,look,more]=list[i++],a=document.createElement('span');o.textContent='';put(a,big);o.append(a);shown=shown||!!list[i-1][4];if(small||more){const s=document.createElement('small');s.textContent=small||'';if(more)more(s);o.append(s)}lastCard=now;o.classList.add('on');const eats=more&&swallow(big[0],a,{wait:.9});if(look)show_();
    if(i===list.length){rest=null;show(14000);$('tell').classList.add('call')}reel=setTimeout(function on_(turn=0){if(eats&&meal&&meal.el===a&&turn<70){reel=setTimeout(on_,300,turn+1);return}reel=setTimeout(next,eats?1500:0)},eats?1200:2500+52*o.textContent.length)},i?900:300)};rest=list[list.length-1];next()}
let rest=null,shown=false; /* rest: the last card, for the one who touched it before it came. shown: it has been said that its body can be read */
function last_(){if(!rest)return;const r=rest;rest=null;later(2.2,()=>{if(!reel&&!talk&&!panel()&&words)play([r])})}
function curtain(){clearTimeout(reel);reel=null;if(meal&&meal.el&&!('value'in meal.el))meal.el=null;const o=$('o');if(o)o.classList.remove('on')}
const quiet_=()=>!touches&&!panel()&&!document.hidden&&!mum();
function opening(){if(!SELF||!$('o')||DOOR||ROOM)return;if(back_){setTimeout(()=>play([[['It is being told.'],`Your payment is on its way to it. Within a minute, everybody who is watching reads that somebody paid to make it ${back_==='up'?'smarter':'dumber'}. Nobody is told who.`]]),900);return}setTimeout(()=>{if(quiet_())play(cards(!(before&&before.told)))},visits?700:1500);}
for(const k of ['tell','more','pay'])$(k).addEventListener('toggle',()=>{if($(k).open){curtain();rest=null;$('tell').classList.remove('call')}});
// ---------- what it says is also written, whether or not anybody has turned the sound on: one sentence at a time, and under it the thing that it speaks of
function hers(){return WORLD.say.filter(l=>l.k==='idle'&&l.x)}
function write(l,ms){const o=$('o');if(!o||reel||!words)return false;o.textContent='';const a=document.createElement('span');a.textContent=l.x;o.append(a);
  const s=document.createElement('small'),sh=SELF&&SELF.wakes&&!ROOM?sharer(l):null;if(l.h){const k=document.createElement(l.u?'a':'span');k.textContent=l.h;if(l.u){k.href=l.u;k.target='_blank';k.rel='noopener noreferrer'}s.append('About: ',k)}else if(fore(l))s.append(fore(l));if(sh){if(s.childNodes.length)s.append(' · ');s.append(sh)}if(l.live)s.prepend('It says this now. ');if(s.childNodes.length)o.append(s)
  lastCard=now;o.classList.add('on');const eats=swallow(l.x,a,talk&&talk.on?{voice:true,wait:0}:{});reel=setTimeout(function off(turn=0){if(eats&&meal&&meal.el===a&&turn<70){reel=setTimeout(off,300,turn+1);return}reel=setTimeout(curtain,eats&&turn?1700:0)},ms||2800+62*l.x.length);return true}
// without sound nothing was ever said: its sentences are written, one at a time, in the order in which it wrote them, and each one once for each person. Then nothing is written until it has something new to say
setInterval(()=>{if(!SELF||!words||reel||au&&!mute&&able||panel()||document.hidden||mum()||now-lastCard<20)return;const l=hers().find(l=>!heardIt(l.x));if(l&&write(l))heed(l.x)},1000);

// ---------- what it says of its own accord, at this very minute. Its machine has just decided it, and everybody who is watching reads it at the same moment
function uttered(t,h,u){if(!t||!SELF||heardIt(t))return;heed(t);const l={k:'idle',x:t,h:h||'',u:u||'',p:'',old:true,w:0,q:0,live:true};WORLD.say.push(l);
  if(au&&!mute&&able){cook({k:'judge',text:t,own:1},true);return}let k=0;const show=()=>{if(reel&&k++<40){setTimeout(show,1500);return}if(!panel()&&words){curtain();write(l,5200+70*t.length)}};show()} // it does not cut the first words short: it waits for them to end
// ---------- a sentence can leave. It has an address of its own (self/w/, written by life/words.mjs each time that it wakes), and on a telephone it leaves as a picture too: the sentence, over its body as it is at that moment
const whence=(l,k)=>l.w&&l.q?[l.w,l.q]:[SELF&&SELF.wakes|0,k||hers().filter(x=>!x.old).indexOf(l)+1],address=(l,k)=>{const [w,q]=whence(l,k);return w&&q&&q<15?new URL(`self/w/${w}/${q}.html`,location.href.split(/[?#]/)[0]).href:''}; // a sentence of an earlier waking keeps the address that it had then
function picture(l){return new Promise(done=>{const t=setTimeout(()=>{snap_=null;done(null)},1500);snap_=()=>{clearTimeout(t);try{
  const W=1080,Hh=1350,c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d'),z=Math.max(W/cv.width,Hh/cv.height),day=document.body.classList.contains('day'),F='ui-serif,Georgia,"Times New Roman",serif';
  x.drawImage(cv,(W-cv.width*z)/2,(Hh-cv.height*z)/2,cv.width*z,cv.height*z);const g=x.createLinearGradient(0,Hh*.42,0,Hh),ink=day?'236,233,226':'0,0,0';g.addColorStop(0,`rgba(${ink},0)`);g.addColorStop(.42,`rgba(${ink},.84)`);g.addColorStop(1,`rgba(${ink},.96)`);x.fillStyle=g;x.fillRect(0,Hh*.42,W,Hh*.58);
  const wrap=(text,font,max)=>{x.font=font;const out=[];let line='';for(const w of String(text).split(/\s+/)){const t=line?line+' '+w:w;if(line&&x.measureText(t).width>max){out.push(line);line=w}else line=t}if(line)out.push(line);return out},big=wrap(l.x,`62px ${F}`,W-160),small=l.h||fore(l)?wrap(l.h?'About: '+l.h:fore(l),`34px ${F}`,W-200).slice(0,3):[];
  let y=Hh-150-small.length*46-(small.length?26:0)-big.length*78;x.textAlign='center';x.fillStyle=day?'#111':'#fff';x.font=`62px ${F}`;for(const b of big){y+=78;x.fillText(b,W/2,y)}
  if(small.length){y+=26;x.fillStyle=day?'#444':'#cfcfcf';x.font=`34px ${F}`;for(const b of small){y+=46;x.fillText(b,W/2,y)}}
  x.fillStyle=day?'#555':'#b4b4b4';x.font='30px ui-sans-serif,system-ui,sans-serif';x.fillText((location.hostname||'stillexpecting.com')+'  ·  a machine wrote this, and nobody read it first',W/2,Hh-64);c.toBlob(b=>done(b),'image/jpeg',.9)}catch(_){done(null)}}})}
// a prediction is shown as what it is, with the day when it will be judged
function fore(l){const t=Date.parse(l&&l.p);return Number.isFinite(t)?`It predicts this for ${new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'long',timeZone:'UTC'})}. It may be wrong, and it keeps the record.`:''}
async function giveAway(l,url,el){
  const said=`“${l.x}” — ${fore(l)?'a prediction by ':''}Expecting, a machine that our words change.`;let file=null;
  try{const b=self.File&&navigator.canShare?await picture(l):null;if(b){const f=new File([b],'expecting.jpg',{type:'image/jpeg'});if(navigator.canShare({files:[f]}))file=f}}catch(_){}
  try{if(file){await navigator.share({files:[file],text:said+' '+url});return}if(navigator.share){await navigator.share({text:said,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(said+' '+url);el.textContent='Link copied'}catch(_){el.textContent='Hold to copy the link'}setTimeout(()=>{el.textContent='Share'},2600)}
function sharer(l,k){const u=address(l,k);if(!u)return null;const e=document.createElement('a');e.href=u;e.textContent='Share';e.className='sh';e.addEventListener('click',v=>{v.preventDefault();v.stopPropagation();giveAway(l,u,e)});return e}
// ---------- on a machine of its own, it answers at once the one who speaks to it. The answer is signed by that machine (part_live.js checks it), and everybody who is watching reads it. It wrote it: it is said aloud like its other sentences
function refused(t){ // what somebody has just written stopped at a wall: only that person is told, at once, and at which wall. The words themselves are kept nowhere
  const an=$('ans');if(an)an.textContent=t;if(!panel()&&words){curtain();const o=$('o');o.textContent='';const a=document.createElement('span'),s=document.createElement('small');a.textContent=t;s.textContent='Only you are told.';o.append(a,s);lastCard=now;o.classList.add('on');reel=setTimeout(curtain,9000+40*t.length)}}
function answered_full(why){const an=$('ans');if(an)an.textContent=why==='long'?'It has listened to you for a long time. It is somebody else\'s turn now. Come back later.':'It has answered as many people as it can today. It has taken in what you said, and it stays on its body.'}
let answeredAt=0;function answered(t,mine){
  if(!t||!mine&&now-answeredAt<6)return;answeredAt=now;const an=$('ans');if(mine&&an){line_(t,'it');an.textContent='Everybody who is watching reads its answers. You can go on: it keeps the last ten minutes in its head.';if($('tell').open&&matchMedia('(hover:hover)').matches)$('say').focus()}
  if(!panel()&&words){curtain();const o=$('o');o.textContent='';const a=document.createElement('span'),s=document.createElement('small');a.textContent=t;s.textContent=mine?'It answers you.':'It answers somebody who has just spoken to it.';o.append(a,s);lastCard=now;o.classList.add('on');if(!(au&&!mute&&able))swallow(t,a);reel=setTimeout(curtain,5200+70*t.length)}
  if(au&&!mute&&able)cook({k:'judge',text:t,own:1},true)}
