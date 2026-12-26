// ---------- the first words, as at the beginning of a film: what it is, what it has been told, and that it is your turn. A touch ends them. If nobody touches it, they come back from time to time
let reel=null,lastCard=0;
// how the things were meant is never counted here, and nobody is asked for one kind or the other: a count is a dare
const things=c=>`${num(c)} ${c===1?'thing':'things'}`;
function cards(first){
  const {c,k}=told2(),N=c+k,was=!first&&before&&before.told,l=[],ask=SELF.question?`It asks: ${SELF.question}`:'';
  if(was){const x=N-was.c-was.k;l.push(x>0?[[`Since you left, it was told ${things(x)}.`],x===1?'It is on its body now.':'They are on its body now.',true]:[['Nobody has told it anything since you left.']]);if(typeof before.body==='string'&&before.body!==(SELF.body&&SELF.body.at||''))l.push([['It has left the body that you knew.'],SELF.body&&SELF.body.why||'',true])}
  else{if(first)l.push([['This machine is made of what it is told.']]);l.push(N?[[`So far, it was told ${things(N)}.`],N===1?'It is still on its body.':N+(SELF.balance.stopped||0)>90?'The last ninety are on its body now.':'Each of them is still on its body.',true]:[['Nobody has told it anything yet.']]);l.push([['It was born without understanding a word.'],'Each sentence teaches it a little.'])}
  l.push([[N?'Tell it something.':'You could be the first.'],ask]);return l}
function play(list){
  const o=$('o');if(!o||reel)return;let i=0;const put=(e,parts)=>{for(const p of parts){if(typeof p==='string')e.append(p);else{const b=document.createElement('b');b.className=p[0];b.style.fontWeight='400';b.textContent=p[1];e.append(b)}}};
  const next=()=>{o.classList.remove('on');reel=setTimeout(function go(turn=0){if(i>=list.length){curtain();return}if(list[i][2]&&(n<220||!laid.length)&&turn<30){reel=setTimeout(go,300,turn+1);return} // on a slow machine, the words wait for the body that they speak about
    const [big,small,look]=list[i++],a=document.createElement('span');o.textContent='';put(a,big);o.append(a);if(small){const s=document.createElement('small');s.textContent=small;o.append(s)}lastCard=now;o.classList.add('on');if(look)show_();
    if(i===list.length){show(14000);$('tell').classList.add('call')}reel=setTimeout(next,2500+52*o.textContent.length)},i?900:300)};next()}
function curtain(){clearTimeout(reel);reel=null;const o=$('o');if(o)o.classList.remove('on')}
const quiet_=()=>!touches&&!$('tell').open&&!$('more').open&&!document.hidden&&!mum();
function opening(){if(!SELF||!$('o')||DOOR)return;setTimeout(()=>{if(quiet_())play(cards(!(before&&before.told)))},visits?700:1500);setInterval(()=>{if(quiet_()&&!reel&&now-lastCard>85)play(cards(true).slice(1))},5000)}
for(const k of ['tell','more'])$(k).addEventListener('toggle',()=>{if($(k).open){curtain();$('tell').classList.remove('call')}});
