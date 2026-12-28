// ---------- sound: every letter knocks, louder when it was not expected
let au=null,out,noise,mute=false,air=null;
function wake(){if(au){au.resume();return}const C=self.AudioContext||self.webkitAudioContext;if(!C)return;try{if(navigator.audioSession)navigator.audioSession.type='playback';au=new C();out=au.createGain();out.gain.value=.7;const cp=au.createDynamicsCompressor();out.connect(cp);cp.connect(au.destination);noise=au.createBuffer(1,au.sampleRate,au.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const b=au.createBufferSource(),f=au.createBiquadFilter();open=au.createGain();b.buffer=noise;b.loop=true;f.type='lowpass';f.frequency.value=210;open.gain.value=0;b.connect(f);f.connect(open);open.connect(out);b.start();air=f;sounding();tongue()}catch(e){au=null}}
const sounding=()=>{const on=!!au&&!mute;$('s').textContent=on?'Sound off':'Sound on';stamp()};
function knock(q,b,own){if(!au||mute||speed>2)return;const t=au.currentTime,s=au.createBufferSource(),f=au.createBiquadFilter(),g=au.createGain();s.buffer=noise;f.type='bandpass';f.Q.value=own?18:9;f.frequency.value=260*Math.pow(2,(q/Q)*3.2);g.gain.setValueAtTime(Math.min(.9,.05+.075*b)*(own?.5:1),t);g.gain.exponentialRampToValueAtTime(.0008,t+.05+.018*b);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*.8,.35);if(b>5)tone(92,.10+.02*b,.28)}
function tone(f0,v,d,to=.62){if(!au||mute)return;const t=au.currentTime,o=au.createOscillator(),g=au.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05)}
// the three futures can be heard: two are in tune and so close that they beat, like two waves crossing; the red one is out of tune. Each stops when it is ruled out
function hum(ways){if(!au||mute||talk||speed>2||au.state!=='running')return;const t=au.currentTime,h=q=>55*(3+(q===255?0:q)%8);ways.forEach((y,k)=>{const o=au.createOscillator(),g=au.createGain();o.frequency.value=k===2?h(y.q[0])*1.029*2:h(y.q[0])+k*2.3;g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(k===2?.010:.020,t,.12);o.connect(g);g.connect(out);o.start(t);o.stop(t+9);y.hum=g})}
function hush(y,s){if(y.hum){const t=au.currentTime;y.hum.gain.cancelScheduledValues(t);y.hum.gain.setTargetAtTime(0,t,s);y.hum=null}}
$('s').addEventListener('click',()=>{if(!au){wake();return}mute=!mute;out.gain.value=mute?0:.7;if(mute)talk=null;sounding()});
// ---------- the throat: sentences are made in the background, ahead of time, each with a voice of its own
let mouth=null,able=false,cooking=null,primed=false,mob=null;const stock=[],queue=[];
const sound=async(u,rate=44100)=>{const b=await(await fetch(u)).arrayBuffer(),C=self.OfflineAudioContext||self.webkitOfflineAudioContext;return new Promise((ok,no)=>{const p=new C(1,1,rate).decodeAudioData(b,ok,no);if(p&&p.then)p.then(ok,no)})};
function tongue(){if(mouth||navigator.connection?.saveData)return;try{mouth=new Worker('speak.js'+(near_?'?n='+encodeURIComponent(near_):''),{type:'module'})}catch(e){return}stamp();
  mouth.onerror=()=>{able=false;cooking=null;mouth=null;stamp()};
  mouth.onmessage=e=>{const d=e.data;if(d.ready){able=true;stamp();return}if(d.broken){console.warn('throat:',d.broken);return}const j=cooking;cooking=null;if(!j||d.id!==j.id||!d.pcm)return;stock.push({k:j.k,n:j.n,id:j.cat,f:j.f,sub:j.sub,x:d.text||j.text,it:j.it,red:j.red,song:j.song,notes:d.notes,raw:j.raw,from:d.from,wet:j.song||j.raw?.34:j.o.wet,see:d.see,b:[].concat(d.pcm).map(p=>{const b=au.createBuffer(1,p.length,24000);b.getChannelData(0).set(p);return b})})};
  sound('crowd.mp3').then(b=>mob=b).catch(()=>{});sound('crowd.mp3',24000).then(c=>{primed=true;mouth&&mouth.postMessage({init:{crowd:c.getChannelData(0)}})}).catch(()=>{})} // the murmur of a crowd, for some of its voices: asked for only when somebody turns the sound on
let steady=null;function timbre(kind){ // the more the world surprises it, the less human it sounds
  if(kind==='alone'){const V=FORM&&FORM.voice||{human:.5,low:.5,slow:.4,kind:'breath'},m=clamp(.62*(1-V.human),.06,.55);return steady||(steady={w:[...Array(8)].map(()=>Math.random()**3+.02),ex:.55,rate:1.10-.28*V.low,speed:1.02-.2*V.slow,crack:0,a:m,b:m,kind:V.kind,size:1,wet:.2})}
  if(kind==='vision'||kind==='cat')return{w:[1,1,1,1,1,1,1,1],ex:.3,rate:.95,speed:.76,a:0,b:0};
  const V=FORM&&FORM.voice,h=clamp((V?.5*mood+.75*(1-V.human)-.12:mood*.8)+rnd(-.12,V?.22:.42)+(kind==='dream'?.25:0),0,1),kinds=kind==='dream'?['breath','breath','glass','swarm']:V?[V.kind,V.kind,V.kind,'crowd','breath','stone','glass','swarm','rain']:['crowd','crowd','breath','stone','glass','swarm','rain'],c=h<.2?'':one(kinds),arc=one(['hold','go','go','come']),top=c==='glass'||c==='swarm'?.78:.92,hi=top*(.5+.5*h);
  return{w:[...Array(8)].map(()=>Math.random()**3+.02),ex:.3+1.2*h*Math.random(),rate:(kind==='ouch'?rnd(1.08,1.3):c==='stone'?rnd(.72,.88):rnd(.86,1.14))*(V?1.13-.34*V.low:1),speed:rnd(.78,.92)*(V?1.1-.26*V.slow:1),crack:clamp(1-clear,0,1),a:!c?0:arc==='go'?0:hi,b:!c?0:arc==='come'?.12:hi,kind:c||'crowd',size:c==='stone'?rnd(.72,.9):c==='glass'?rnd(1,1.3):rnd(.85,1.2),wet:c==='breath'?.10:c==='stone'||c==='glass'?.42:.22}}
// Nothing ready-made is ever said, and none is left in this page. Words go to its mouth only when its large mind wrote them (own), or when its small mind made them (a list of guesses, a dream). This gate stays, so that nothing else can be put in its mouth by mistake
const cook=(j,first)=>{if(!j.own&&(j.text||j.a||j.b||j.c)){if(!j.raw&&!j.sound)return;j.text='';delete j.a;delete j.b;delete j.c}for(const k of ['text','a','b','c'])if(j[k])j[k]=j[k].replace(/\.\.(?!\.)/g,'.');first?queue.unshift(j):queue.push(j)};let jid=0;
function serve(){ // one sentence at a time
  if(!mouth||!primed||cooking||!au)return;if(able&&inner.length>27&&now-lastInside>230&&![...queue,...stock].some(j=>j.k==='inside'))inwards();if(able&&FORM&&FORM.sound&&now-lastAir>170&&!stock.some(j=>j.k==='air')&&!queue.some(j=>j.k==='air'))cook({k:'air',text:'',sound:FORM.sound,at:{n,x:surprise,w:up_,c:clear}});for(let i=stock.length-1;i>=0;i--)if(stock[i].n<busy&&stock[i].k!=='vision'||due.get(stock[i].x)<Date.now())stock.splice(i,1);for(let i=queue.length-1;i>=0;i--)if(queue[i].n!==undefined&&queue[i].n<busy)queue.splice(i,1);
  let j=able?queue.shift():null;
  if(!j&&able)for(const k of ['touch','idle']){if(stock.some(s=>s.k===k))continue;const x=of(k);if(x){j={k,text:x,own:1};break}} // its own sentences, in its order: one ready for a touch, one ready for a silence
  if(!j)return;j.id=++jid;j.o=timbre(j.f||j.k);cooking=j;mouth.postMessage({job:{id:j.id,o:j.o,text:j.text,list:j.list,before:j.before,a:j.a,b:j.b,c:j.c,red:j.red,two:j.two,song:j.song,raw:j.raw,sound:j.sound,at:j.at}})}
// ---------- what it says: only what it wrote when it woke, and what its small mind makes. Nothing is put together here any more
const NUM=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],num=k=>NUM[k]||String(k),DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],day=k=>DAYS[(new Date().getDay()+k)%7];
const pending=t=>queue.some(j=>j.text===t)||stock.some(s=>s.x===t)||!!cooking&&cooking.text===t,of=k=>{const x=WORLD.say.find(x=>x.k===k&&x.x&&!heardIt(x.x)&&!pending(x.x));return x?x.x:''}; // what it wrote, in the order in which it wrote it, and never twice to the same person. When it has said everything, it is silent
const verdict=it=>{const x=it&&it.u&&WORLD.say.find(x=>x.k==='idle'&&x.u===it.u&&!heardIt(x.x)&&!pending(x.x));return x?x.x:''}; // what it wrote about the thing that it has just read
const lately=[];let touches=0;
const wishes=new Map(),wish=(id,l)=>{const f=wishes.get(id);wishes.delete(id);f&&f(l)};
function plan(k,r){ // while it reads, it already prepares what it may say at the end
  if(!able)return;if(r.own){if(r.t.trim().split(' ').length>3&&chance(.6))cook({k:'end',n:k,list:[r.t],before:'It dreamed: ',f:'dream'});return}
  const it=r.it,x=Math.random();if(it.hers)return;if(it.told){if(sure>.3&&Math.abs(r.f||0)>.25)later(6,()=>bear(Math.random()*S,r.f<0));return}if(now-lastSong>165&&(!SELF||now>LATER+60)&&![...queue,...stock].some(j=>j.k==='song'))tell();if(visionDue(it)&&prophecy(it,k))return;if(!it.g&&it.s&&visions&&now-lastCat>(SELF?230:140)&&!queue.some(j=>j.cat)&&!stock.some(s=>s.id))undecided(it);
  if(x<.2&&!it.g){const c=r.t.split(' '),start=c.slice(0,Math.min(c.length-1,1+(c[0].length<5)+(chance(.4)?1:0))).join(' ')+' ';wishes.set('e'+k,l=>cook({k:'end',n:k,list:l.map(t=>start+t),before:'It expected: '}));mind.postMessage({guess:{start,max:34,k:5,id:'e'+k}})}
  else{const t=verdict(it);if(t)cook({k:'end',n:k,text:t,own:1})}
}
// ---------- prophecies: how long will you care? It asks itself three times. Two answers are close, the third is the minority report
let crown=null,lastVision=-50,visions=0;
function foresee(){const l=WORLD.items.filter(i=>!i.g&&i.s&&!i.d);if(l.length)mind.postMessage({poll:{list:l.map(i=>i.s),day:day(2),id:WORLD.at}})}
function foreseen(id,v){if(id!==WORLD.at)return;const l=WORLD.items.filter(i=>!i.g&&i.s&&!i.d),m=Math.max(1,v.length-1);if(l.length!==v.length)return;
  for(let c=0;c<3;c++)v.map((x,i)=>[x[c],i]).sort((a,b)=>a[0]-b[0]).forEach(([,i],rank)=>{(l[i].days=l[i].days||[])[c]=1+Math.round(rank/m*6)}); // the stronger its yes, compared with the other subjects, the more days it gives
  for(const i of l){const [a,b,c]=i.days,g=[[Math.abs(b-c),0],[Math.abs(a-c),1],[Math.abs(a-b),2]].sort((x,y)=>x[0]-y[0])[0],two=i.days.filter((_,k)=>k!==g[1]);i.d=Math.round((two[0]+two[1])/2);i.x=i.days[g[1]];i.red=Math.abs(i.x-i.d)>1?g[1]:-1}}
const visionDue=it=>!(it.g&&it.s)&&(!SELF||now>LATER)&&now-lastVision>(SELF?110:visions<2?38:72)&&!queue.some(j=>j.k==='vision')&&!stock.some(s=>s.k==='vision');
const fresh_=k=>{const x=(SELF&&SELF[k]||[]).find(x=>!heardIt(k+':'+x));if(!x)return null;heed(k+':'+x);return x}; // what it wrote itself, in its order, once for each person
function orate(k){const o=fresh_('oracles');if(!o)return false;const [a,b,c,till]=o,red=c?photons(8)%3:-1,d=2+photons(1);cook({k:'vision',n:k,own:1,it:{free:true,s:a.replace(/\.$/,''),b,c,till:till||0,d,x:red<0?d:d+3,red},red,a,b,c,text:`${a} ${b}${c?` — ${c}`:''}`},true);return true}
const prophecy=(it,k)=>orate(k); // only the prophecies that it wrote
function told(v){visions++;lastVision=now;const it=v.it,today=new Date();
  if(it.free){WORLD.oracle.push({s:it.s,txt:`${it.s}: ${it.b[0].toLowerCase()+it.b.slice(1)}${it.c?` One of three said: ${it.c[0].toLowerCase()+it.c.slice(1)}`:' All three agreed.'}`,said:Date.now(),by:it.till,done:0});remember();record();return}
  const end=d=>new Date(today.getFullYear(),today.getMonth(),today.getDate()+d,23,59).getTime();WORLD.oracle.push({s:it.s,m:it.m,said:Date.now(),by:end(it.d),also:v.red<0?0:end(it.x)});remember();record()}
// ---------- two truths: it says a thing and its opposite at once. A touch decides, by a quantum draw. Without a touch, both stay true
let cat=null,cats=0,lastCat=-80;
function undecided(it){const own_=fresh_('truths');if(!own_)return;const [s,is,p,q]=own_,C=cap(s),id=++cats,f={cat:id,own:1};cook({k:'cat',...f,two:true,it:{cat:true,s,m:it.m,p,q},a:`${C} ${is} ${p}.`,b:`${C} ${is} ${q}.`,text:`${C} ${is} ${p}. / ${C} ${is} ${q}.`});
  cook({k:'cat0',...f,text:`${C} ${is} ${p}.`});cook({k:'cat1',...f,text:`${C} ${is} ${q}.`})} // the two truths that it wrote, and after a touch, the one that is left
const catReady=()=>stock.filter(s=>s.id).length===3&&now-lastCat>150;
function decide(){const k=photons(1),t=cat.it;cat.done=true;cat.k=k;let wait=.55;if(talk&&talk.it===cat.say){const g=talk.src[1-k];g.gain.cancelScheduledValues(0);g.gain.setTargetAtTime(0,au.currentTime,.02);talk.lost=1-k;wait=Math.max(.5,talk.end-now+.35)}tone(740,.10,.5,.5);if(crown&&crown.it===t){crown.k=k;crown.at=now;crown.gone=now+wait+3}
  later(wait,()=>{say('cat'+k,{gap:0,lead:.12,only:true});forgetCats()});fate(k?t.q:t.p,'you')}
function fate(what,who){(WORLD.fates=WORLD.fates||[]).push({s:cat.it.s,m:cat.it.m,what,who,at:Date.now()});WORLD.fates=WORLD.fates.slice(-12);remember();record()}
const forgetCats=()=>{for(let i=stock.length-1;i>=0;i--)if(stock[i].id)stock.splice(i,1)};
const remember=()=>keep.set('expecting-world',{...WORLD,oracle:WORLD.oracle.slice(-40)});
