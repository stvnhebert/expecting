// ---------- the words become the body, and one can see it. When it writes a sentence, its small mind reads it here at once: each letter leaves the sentence, goes into the head and makes the next slices of the body. What somebody tells it goes in by the same way
let meal=null,bite=0,lit=0;const flock=[],LEG=.6; // LEG: how long a letter is in the air
const onScreen=p=>{if(!VP)return null;const z=VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15];return z<.1?null:[((VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12])/z+1)/2*cv.clientWidth,(1-(VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13])/z)/2*cv.clientHeight,z]};
const inks=self.Highlight&&self.CSS&&CSS.highlights?new Highlight():null;if(inks)CSS.highlights.set('eaten',inks); // the letters that have gone in stay readable, but pale
function swallow(t,el,o={}){ // t: the words, el: where they are written (a line of text or the box in which somebody typed them)
  if(!t||!awake||document.hidden||meal&&meal.told&&!o.told)return false;if(inks)inks.clear();if(o.told)pricked=after_=null;const node=el&&el.firstChild&&el.firstChild.nodeType===3&&el.firstChild.data.startsWith(t)?el.firstChild:null;
  meal={t,el:el||null,node,n:-2,i:0,seen:-1,bits:[],due:[],from:now+(o.wait??.8),pace:o.pace||.075,next:0,voice:!!o.voice,told:!!o.told,born:now};if(node&&inks){meal.eaten=document.createRange();meal.eaten.setStart(node,0);meal.eaten.setEnd(node,0);inks.add(meal.eaten)}return true}
function seat(m){ // what it was reading is put aside: this comes first
  m.next=now;if(m.voice){m.n=-3;return}order.unshift({t:m.t,s:'',meal:m,...(m.told?{told:true}:{hers:true})});fresh=ni;for(const s of steps)if(s.end)got++;if(cur&&cur.end)got++;steps.length=0;cur=null;busy=-1;far.length=0;mind.postMessage({drop:true});m.n=-1}
function leave_(m){ // one letter leaves
  const c=m.t[m.i],b=m.bits[m.i]||2;let x=0,y=0,f=20,seen=false;if(c!==' '&&!calm&&m.el&&flock.length<40){if(m.node){const r=document.createRange();r.setStart(m.node,m.i);r.setEnd(m.node,m.i+1);const q=r.getBoundingClientRect();x=q.left+q.width/2;y=q.top+q.height/2;seen=q.width>0}else{const q=m.el.getBoundingClientRect();x=q.left+16;y=q.top+q.height/2;seen=q.width>0}f=parseFloat(getComputedStyle(m.el).fontSize)||20}
  if(m.eaten)m.eaten.setEnd(m.node,m.i+1);else if(m.el&&'value'in m.el)m.el.value=m.t.slice(m.i+1);
  if(seen){const e=document.createElement('span');e.textContent=c;e.style.fontSize=f+'px';$('fly').append(e);flock.push({e,x,y,t:now,s:1+.09*Math.min(8,b),k:(m.i%2?1:-1)*(18+22*Math.random())})}
  m.due[m.i]=now+(seen?LEG:0);m.i++}
function dine(dt){
  const m=meal;if(m){
    if(now-m.born>45)over();
    else if(m.n===-2){if(now>=m.from&&speed<3&&(m.voice||!talk))seat(m)}
    else if(m.voice){const s=talk?clamp((now+LEG*.6-talk.at)/Math.max(.5,talk.end-talk.at-.1),0,1)*m.t.length:m.t.length;let k=0;while(m.i<m.t.length&&m.i<s&&k++<4)leave_(m);if(m.i>=m.t.length)over()}
    else{let k=0;while(m.i<m.t.length&&m.seen>=m.i&&now>=m.next&&k++<3){leave_(m);m.next=Math.max(m.next+m.pace,now-.15)}}}
  const h=flock.length?onScreen(add(P,T,.15)):null;for(let i=flock.length-1;i>=0;i--){const f=flock[i],u=(now-f.t)/LEG;if(u>=1||!h){f.e.remove();flock.splice(i,1);continue}const v=u*u*(3-2*u)*.45+u*u*u*.55,q=Math.sin(Math.PI*u)*f.k,z=(1+(f.s-1)*Math.min(1,u*3))*(1-.62*v);f.e.style.transform=`translate(${(f.x+(h[0]-f.x)*v+q).toFixed(1)}px,${(f.y+(h[1]-f.y)*v).toFixed(1)}px) translate(-50%,-50%) scale(${z.toFixed(3)})`;f.e.style.opacity=u>.86?((1-u)/.14).toFixed(2):'1'}
  const on=meal&&meal.n!==-2&&!meal.voice?1:0;bite+=(on-bite)*(1-Math.exp(-dt*(on?1.5:.8)));lit+=((on||flock.length?1:0)-lit)*(1-Math.exp(-dt*(on?3:.55)))}
// what the words of this person did to its body: a letter that it did not expect makes a thorn there, and the sharpest one stands in one of the words
let pricked=null;const prick=m=>{let k=1,c=0;m.bits.forEach((b,i)=>{if(i<1||!/[a-z]/i.test(m.t[i]||''))return;if(b>5)c++;if(b>(m.bits[k]||0))k=i});const w=(m.t.slice(0,k+1).match(/[\w']*$/)||[''])[0]+(m.t.slice(k+1).match(/^[\w']*/)||[''])[0];return{c,w:w.slice(0,24),t:m.t.trim()}};
const thorns_=()=>{const p=pricked;return!p?'':p.c&&p.w?`Your words made ${num(p.c)} ${p.c===1?'thorn':'thorns'} on its body: it did not expect “${p.w}”. `:'It expected nearly every letter of it: your words left its body smooth. '};
const over=()=>{if(meal&&meal.told&&!meal.no){pricked=prick(meal);if(after_)after_();if(!$('tell').open)later(.7,yours_)}if(meal&&meal.el&&'value'in meal.el){meal.el.value='';meal.el.readOnly=false}meal=null},dining=()=>!!meal,ready=st=>st.end?now>=(meal.due[st.i-1]||0)+.04:now>=(meal.due[st.i]??Infinity);
// ---------- the letters that it is reading are written along its body, next to the slices that they have just made, and then they sink into it
const GN=matchMedia('(pointer:coarse)').matches?20:34,glyphs=[],spare=[];let hushed=false;
function inked(st){if(st.own&&st.first)hushed=RAW.test(st.whole||'x[');if(!words||calm||speed>2||st.own&&hushed||!/\S/.test(st.c)||document.hidden||DOOR)return;glyphs.push({c:st.c,own:st.own,a:n+Math.max(0,todo.length-1),t:0});if(glyphs.length>GN)gone_(0)}
const gone_=i=>{const g=glyphs.splice(i,1)[0];if(g.e){g.e.style.opacity='0';spare.push(g.e)}};
function letters_(){
  if(!glyphs.length)return;const H_=cv.clientHeight,LIFE=3.6,FS=clamp(H_*.05,36,120);for(let i=glyphs.length-1;i>=0;i--){const g=glyphs[i];if(!g.t){if(n<=g.a+1)continue;const k=(g.a%RM)*3,j=((g.a-2+RM)%RM)*3;g.p=[cx[k],cx[k+1],cx[k+2]];g.d=nrm([cx[k]-cx[j],cx[k+1]-cx[j+1],cx[k+2]-cx[j+2]]);let r=0;for(const x of rim)r+=x;g.r=r/S+.30;g.t=now;g.e=spare.pop()||$('fly').appendChild(document.createElement('span'));g.e.textContent=g.c;g.e.className=g.own?'g d':'g';g.e.style.fontSize=FS+'px'}
    const u=(now-g.t)/LIFE;if(u>=1||!words){gone_(i);continue}let s=cross(g.d,dirc);if(dot(s,up)<0)s=mul(s,-1);s=nrm(s);const q=onScreen(add(g.p,s,g.r*(1-.75*u*u*u))),b=q&&onScreen(add(add(g.p,s,g.r),g.d,.3));if(!q||!b){g.e.style.opacity='0';continue}
    const f=.17*H_/2*2.365/q[2],w_=Math.atan2(b[1]-q[1],b[0]-q[0]),turn_=Math.abs(w_)>Math.PI/2?w_-Math.sign(w_)*Math.PI:w_,o=Math.min(1,u*14,(1-u)*2.6)*clamp((f-8)/5,0,1)*(1-veil*.75)*(1-closer);
    g.e.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%) rotate(${turn_.toFixed(3)}rad) scale(${(Math.min(FS*1.1,f)/FS).toFixed(3)})`;g.e.style.opacity=o.toFixed(2)}}
// ---------- every part of the body keeps the words that made it. A finger that stays on it, or a mouse, reads them there
const segs=[];let part=null,at_=[0,0],dwell=0;
const note_=st=>{const r=reads.get(st.n),q=segs[segs.length-1];if(st.first||!q||q.k!==st.n){const i=r&&r.it;segs.push({a:n+todo.length,k:st.n,t:'',by:st.own?'dream':i&&i.told?'told':i&&i.hers?'hers':'read',live:speed<=2&&!(i&&i.past),u:i&&i.u||''});if(segs.length>9000)segs.splice(0,1000);const o=segs[segs.length-60];if(o)o.flat=o.beat=null}const g=segs[segs.length-1];g.t+=st.c;if(st.end)g.done=true;if(g.by!=='dream'&&speed<=2){(g.flat||=[]).push(flat_);(g.beat||=[]).push([st.slot,st.bits])}},voiced=t=>segs.push({a:n+todo.length,k:-9,t,by:'hers',u:''});
function under(x,y){if(!VP||!segs.length)return-1;const g=.62*Math.max(.6,BODY.girth)*2.365*(W/H<1?Math.max(W/H,.62):1)*cv.clientHeight/2;let best=-1,bz=1e9;for(let i=Math.max(base,n-RM+4);i<n;i+=3){const k=(i%RM)*3,q=onScreen([cx[k],cx[k+1],cx[k+2]]);if(!q||q[2]<1.6)continue;const d=Math.hypot(q[0]-x,q[1]-y)/clamp(g/q[2],13,70);if(d<1&&q[2]+d*1.5<bz){bz=q[2]+d*1.5;best=i}}for(let i=0;i<fn;i++){const q=onScreen([fpos[i*3],fpos[i*3+1],fpos[i*3+2]]);if(!q||q[2]<1.6)continue;const d=Math.hypot(q[0]-x,q[1]-y)/clamp(g/q[2],13,70);if(d<1&&q[2]+d*1.5<bz){bz=q[2]+d*1.5;best=fnum[i]}}return best}
const BY={read:'It read these words, and this part of its body grew from them.',dream:'It dreamed these words, and this part of its body grew from them.',hers:'It wrote this, and this part of its body grew from it.',told:'You told it this, and this part of its body grew from it.'};
function point(x,y,hover){ // which words made the part that is there
  const i=under(x,y);if(i<0||!hover&&n-i<60)return false;let q=0,z=segs.length-1;while(q<z){const m=q+z+1>>1;if(segs[m].a<=i)q=m;else z=m-1}const s=segs[q],t=s.by==='dream'&&RAW.test(s.t)?'…':s.t.trim();if(!t)return false;if(part&&part.s===s)return true;part={s,a:s.a,b:q+1<segs.length?segs[q+1].a-1:1e9,hover:!!hover,k:part?part.k:0};
  $('w1').textContent=t;$('w2').textContent=BY[s.by];for(const e of ['w3','w4'])$(e).textContent='';$('w').classList.add('on');document.body.classList.add('pt');return true}
function unpoint(){clearTimeout(dwell);if(!part||part.gone)return;part.gone=now;document.body.classList.remove('pt');if(!(words&&talk&&talk.on))$('w').classList.remove('on')}
const chosen=dt=>{if(part){part.k+=((part.gone?0:1)-part.k)*(1-Math.exp(-dt*7));if(part.gone&&part.k<.02)part=null}if(part)return[part.a,part.run?part.a+(part.b-part.a)*clamp((now-part.run)/part.dur,0,1):part.b,part.k];const s=segs[segs.length-1];return s&&lit>.02&&(s.by==='hers'||s.by==='told')?[s.a,1e9,lit*.62]:lit>.02&&segs.length>1&&['hers','told'].includes(segs[segs.length-2].by)?[segs[segs.length-2].a,s.a-1,lit*.62]:[0,0,0]};
cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons||part&&!part.gone&&part.until>now)return;at_=[e.clientX,e.clientY];clearTimeout(dwell);if(part&&!part.gone&&under(...at_)<0){unpoint();return}dwell=setTimeout(()=>{if(!talk&&!dining()&&!hold&&!$('tell').open&&!$('more').open&&!(reel&&!shown)){if(part&&part.gone)part=null;point(at_[0],at_[1],true)||unpoint()}},part&&!part.gone?40:130)});
// when somebody has told it something and closes the box, the eye goes to the part of the body that grew from these words, and shows it to him
let yours=null,soon_=0;const yours_on=()=>!!part&&!part.gone&&part.until>now||soon_>now; /* while this is shown, or about to be, nothing else is written */
function reveal(s,q,text,l,pace=.085){ // the eye goes to one part of the body, and the words that made it light up again one letter at a time, with their sound
  const b=q+1<segs.length?segs[q+1].a-1:n,m=Math.min(n-1,(s.a+b)>>1),dur=pace*Math.max(6,(s.beat||[]).length),end=now+(l?7.5:text?4.5:2.6)+dur;
  part={s,a:s.a,b,hover:false,k:0,run:now+1.1,dur,until:end};gaze={n:m,e:nrm(add(spot_(m,n),mass,-1)),until:end,close:true,pts:[.15,.5,.85].map(u=>spot_(Math.min(n-1,Math.round(s.a+(b-s.a)*u)),n)),flat:(s.flat||[]).filter((_,i)=>i%7===3)};seek=0;lastCard=now;
  if(text){$('w1').textContent=text;$('w2').textContent=BY[s.by];$('w3').textContent=$('w4').textContent='';if(l)$('w3').append(l);if(words)$('w').classList.add('on');document.body.classList.add('pt')}
  (s.beat||[]).forEach(([z,k],i)=>later(1.1+i*pace,()=>{if(part&&part.s===s&&!part.gone&&!talk)knock(z,Math.max(2.4,k))}));
  const p=part;later(end-now,()=>{lastCard=now;if(part===p){unpoint();later(.5,()=>{if(l&&l.parentNode===$('w3'))l.remove()})}})}
// when nothing has happened for a while, it goes back to something that it has read, so that whoever only watches sees it too: these words are this part of its body
const glance=()=>{if(calm||part||talk||hold||speed>2)return;let q=segs.length-1;while(q>=0&&!(segs[q].by==='hers'&&segs[q].done&&segs[q].beat))q--;if(q>=0)reveal(segs[q],q,'',null,.05)}; // among the first words: while it is said that its body is made of words, the sentence that has just gone in lights up there
let recalled=0;function recall(){
  if(!words||calm||part||talk||reel||panel()||hold||dining()||speed>2||DOOR||mum()||now<70||now-recalled<75||now-lastCard<9||now-quiet<5||now-(blows[blows.length-1]||-99)<15)return false;
  const l=segs.map((s,i)=>[s,i]).filter(([s,i])=>s.live&&s.done&&!s.again&&i<segs.length-2&&s.a>n-RM+90&&s.beat&&s.beat.length>17&&(s.by==='read'||s.by==='hers'));if(!l.length)return false;
  const r=l.filter(([s])=>s.by==='read'),[s,i]=one(r.length?r:l);s.again=true;recalled=now;reveal(s,i,s.t.trim(),null);return true}
function yours_(turn=0){
  if(!pricked||yours===pricked||$('tell').open)return;if(part||talk||reel||panel()||hold||dining()||speed>2){if(turn<30){soon_=now+1.2;later(1,()=>yours_(turn+1))}return}
  let q=segs.length-1;while(q>=0&&segs[q].by!=='told')q--;const s=segs[q];if(!s)return;if(s.t.trim().length<pricked.t.length-1&&turn<40){soon_=now+1.2;later(1,()=>yours_(turn+1));return}soon_=0;yours=pricked; /* on a slow machine, its body is still reading them */reveal(s,q,pricked.t,souvenir(pricked.t))}
$('tell').addEventListener('toggle',()=>{if(!$('tell').open&&pricked&&yours!==pricked){soon_=now+1;later(.7,yours_)}});
cv.addEventListener('pointerleave',()=>{if(part&&part.hover)unpoint()});
