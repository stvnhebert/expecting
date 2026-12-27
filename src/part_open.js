// ---------- the first words, as at the beginning of a film: one sentence of its own, what it is, what it has been told, and that it is your turn. A touch ends them. If nobody touches it, they come back from time to time
let reel=null,lastCard=0;
// how the things were meant is never counted here, and nobody is asked for one kind or the other: a count is a dare
const things=c=>`${num(c)} ${c===1?'thing':'things'}`;
function cards(first,again){
  const {c,k}=told2(),N=c+k,was=!first&&before&&before.told,l=[],ask=SELF.question?`It asks: ${SELF.question}`:'',mine=!again&&(hers().find(x=>x.h)||hers()[0]);
  if(mine){l.push([[mine.x],mine.h?'About: '+mine.h:'']);lineAt=hers().indexOf(mine)+1} // the door: before anything is explained, it speaks
  if(was){const x=N-was.c-was.k;l.push(x>0?[[`Since you left, it was told ${things(x)}.`],x===1?'It is on its body now.':'They are on its body now.',true]:[['Nobody has told it anything since you left.']]);if(typeof before.body==='string'&&before.body!==(SELF.body&&SELF.body.at||''))l.push([['It has left the body that you knew.'],SELF.body&&SELF.body.why||'',true])}
  else{if(first&&mine)l.push([['A machine wrote that.'],'It reads the news every three hours. Nobody reads it first.']);l.push(N?[['It is made of what it is told.'],`So far, ${things(N)}. ${N===1?'It is still on its body.':N+(SELF.balance.stopped||0)>90?'The last ninety are on its body now.':'Each of them is still on its body.'}`,true]:[['It is made of what it is told.'],'Nobody has told it anything yet.']);if(again)l.push([['It was born without understanding a word.'],'Each sentence teaches it a little.'])}
  l.push([[N?'Tell it something.':'You could be the first.'],ask]);return l}
function play(list){
  const o=$('o');if(!o||reel)return;let i=0;const put=(e,parts)=>{for(const p of parts){if(typeof p==='string')e.append(p);else{const b=document.createElement('b');b.className=p[0];b.style.fontWeight='400';b.textContent=p[1];e.append(b)}}};
  const next=()=>{o.classList.remove('on');reel=setTimeout(function go(turn=0){if(i>=list.length){curtain();return}if(list[i][2]&&(n<220||!laid.length)&&turn<30){reel=setTimeout(go,300,turn+1);return} // on a slow machine, the words wait for the body that they speak about
    const [big,small,look]=list[i++],a=document.createElement('span');o.textContent='';put(a,big);o.append(a);if(small){const s=document.createElement('small');s.textContent=small;o.append(s)}lastCard=now;o.classList.add('on');if(look)show_();
    if(i===list.length){show(14000);$('tell').classList.add('call')}reel=setTimeout(next,2500+52*o.textContent.length)},i?900:300)};next()}
function curtain(){clearTimeout(reel);reel=null;const o=$('o');if(o)o.classList.remove('on')}
const quiet_=()=>!touches&&!$('tell').open&&!$('more').open&&!document.hidden&&!mum();
function opening(){if(!SELF||!$('o')||DOOR)return;setTimeout(()=>{if(quiet_())play(cards(!(before&&before.told)))},visits?700:1500);setInterval(()=>{if(quiet_()&&!reel&&now-lastCard>85)play(cards(true,true))},5000)}
for(const k of ['tell','more'])$(k).addEventListener('toggle',()=>{if($(k).open){curtain();$('tell').classList.remove('call')}});
// ---------- what it says is also written, whether or not anybody has turned the sound on: one sentence at a time, and under it the thing in the news that it speaks of
let lineAt=0,round_=false;function hers(){return WORLD.say.filter(l=>l.k==='idle'&&l.x)}
function write(l,ms){const o=$('o');if(!o||reel||!words)return false;o.textContent='';const a=document.createElement('span');a.textContent=l.x;o.append(a);
  if(l.h){const s=document.createElement('small'),k=document.createElement(l.u?'a':'span');k.textContent=l.h;if(l.u){k.href=l.u;k.target='_blank';k.rel='noopener noreferrer'}s.append('About: ',k);o.append(s)}
  lastCard=now;o.classList.add('on');reel=setTimeout(curtain,ms||2800+62*l.x.length);return true}
// without sound nothing was ever said: now its sentences come round in silence, and after each round it asks again
setInterval(()=>{if(!SELF||!words||reel||au&&!mute&&able||$('tell').open||$('more').open||document.hidden||mum()||now-lastCard<20)return;const l=hers();if(!l.length)return;if(lineAt&&lineAt%l.length===0&&!touches&&!round_){round_=true;play(cards(true,true));return}if(write(l[lineAt%l.length])){lineAt++;round_=false}},1000);
