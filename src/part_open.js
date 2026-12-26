// ---------- the first words, as at the beginning of a film: what it is, what it has been told, and that it is your turn. A touch ends them. If nobody touches it, they come back from time to time
let reel=null,lastCard=0;
const things=(c,a,b)=>`${num(c)} ${c===1?a:b}`,balance_=(c,k,lead,end='.')=>[lead,['c',things(c,'cruel thing','cruel things')],' and ',['k',things(k,'kind one','kind ones')],end];
function cards(first){
  const {c,k}=told2(),t=NERVE?NERVE.tell:.5,was=!first&&before&&before.told,l=[],ask=SELF.question?`It asks: ${SELF.question}`:'';
  if(was){const x=c-was.c,y=k-was.k;l.push(x<0||y<0||!x&&!y?[['Nobody has told it anything since you left.']]:[balance_(x,y,'Since you left, it was told '),'They are on its body now.',!!(x||y)]);if(was.t<.6&&t>=.6)l.push([['It begins to tell them apart.'],'It could not when you left.']);if(typeof before.body==='string'&&before.body!==(SELF.body&&SELF.body.at||''))l.push([['It has left the body that you knew.'],SELF.body&&SELF.body.why||'',true])}
  else{if(first)l.push([['This machine is made of what it is told.']]);l.push(c+k?[balance_(c,k,'So far: '),c+k===1?'It is still on its body.':c+k+(SELF.balance.stopped||0)>90?'The last ninety are on its body now.':'Each of them is still on its body.',true]:[['Nobody has told it anything yet.']]);l.push([[apart()],t<.6?'It was born like this. It can only learn the difference from what it is told.':'People and machines have taught it, one sentence after the other.'])}
  l.push([[c+k?'Tell it something.':'You could be the first.'],ask]);return l}
function play(list){
  const o=$('o');if(!o||reel)return;let i=0;const put=(e,parts)=>{for(const p of parts){if(typeof p==='string')e.append(p);else{const b=document.createElement('b');b.className=p[0];b.style.fontWeight='400';b.textContent=p[1];e.append(b)}}};
  const next=()=>{o.classList.remove('on');reel=setTimeout(function go(turn=0){if(i>=list.length){curtain();return}if(list[i][2]&&(n<220||!laid.length)&&turn<30){reel=setTimeout(go,300,turn+1);return} // on a slow machine, the words wait for the body that they speak about
    const [big,small,look]=list[i++],a=document.createElement('span');o.textContent='';put(a,big);o.append(a);if(small){const s=document.createElement('small');s.textContent=small;o.append(s)}lastCard=now;o.classList.add('on');if(look)show_();
    if(i===list.length){show(14000);$('tell').classList.add('call')}reel=setTimeout(next,2500+52*o.textContent.length)},i?900:300)};next()}
function curtain(){clearTimeout(reel);reel=null;const o=$('o');if(o)o.classList.remove('on')}
const quiet_=()=>!touches&&!$('tell').open&&!$('more').open&&!document.hidden&&!mum();
function opening(){if(!SELF||!$('o')||DOOR)return;setTimeout(()=>{if(quiet_())play(cards(!(before&&before.told)))},visits?700:1500);setInterval(()=>{if(quiet_()&&!reel&&now-lastCard>85)play(cards(true).slice(1))},5000)}
for(const k of ['tell','more'])$(k).addEventListener('toggle',()=>{if($(k).open){curtain();$('tell').classList.remove('call')}});
