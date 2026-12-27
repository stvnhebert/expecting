// ---------- the voice: first a murmur of everything it could say, then one thing
let bus=null,wet=null,talk=null,lvl=0,quiet=-99,hello=0,lastTap=0,words=true;const ears=[],lv=[0,0,0],taps=[],BN=24;
function throat(){if(bus)return;bus=au.createGain();bus.gain.value=1.5;const v=au.createConvolver(),n=Math.floor(au.sampleRate*1.8),ir=au.createBuffer(2,n,au.sampleRate);wet=au.createGain();for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0,y=0;i<n;i++){y+=((Math.random()*2-1)-y)*.35;d[i]=y*Math.exp(-i/n*6.5)}}v.buffer=ir;wet.gain.value=.22;bus.connect(out);bus.connect(v);v.connect(wet);wet.connect(out);
  for(let k=0;k<3;k++){const g=au.createGain();let o=g;if(au.createStereoPanner){o=au.createStereoPanner();o.pan.value=[-.55,.55,0][k];g.connect(o)}o.connect(bus);ears.push(g)}}
function murmur(t,lead,deep){if(!mob||lead<=.1)return;const s=au.createBufferSource(),g=au.createGain(),f=au.createBiquadFilter();s.buffer=mob;s.loop=true;s.playbackRate.value=deep?rnd(.5,.62):rnd(.8,1.25);f.type='lowpass';f.frequency.setValueAtTime(deep?300:9000,t);if(deep)f.frequency.exponentialRampToValueAtTime(5200,t+lead);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime((.30+.45*Math.min(1,lead))*(deep?.95:1),t+lead);g.gain.setTargetAtTime(0,t+lead,.006);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*12);s.stop(t+lead+.08)}
function say(kind,{gap=13,lead=1.1+Math.random()*.6,n,only}={}){
  if(!au||mute||talk||speed>2||document.hidden||now-quiet<gap||mum()&&kind!=='air'&&kind!=='alone'||alone_&&kind!=='alone'&&alone_.busy())return false;throat();
  let i=stock.findIndex(s=>s.k===kind&&(n===undefined||s.n===n)),it=i>=0?stock.splice(i,1)[0]:null;
  if(!it){if(only||!vox)return false;const l=recorded(kind,n);if(!l)return false;it={k:kind,x:l.t,b:[vox],a:Math.max(0,l.a-.05),d:l.d+.16,r:rnd(.9,1.08),wet:.22}}
  if(kind==='vision')lead=2.2;const t=au.currentTime+.02,q=lead>.1?lead+(kind==='vision'?.22:.09):0,r=it.r||1,d=(it.d||it.b[0].duration)/r;murmur(t,lead,kind==='vision');if(kind==='vision')tone(41,.55,3,1.02);
  wet.gain.setTargetAtTime(it.b.length>1?.26:it.wet??.22,t,.05);const src=it.b.map((b,k)=>{const s=au.createBufferSource(),g=au.createGain();s.buffer=b;s.playbackRate.value=r;s.connect(g);g.connect(it.b.length>1?ears[k]:bus);s.start(t+q,it.a||0,it.d||b.duration);return g});
  talk={at:now+q,end:now+q+d+.1,text:it.x,f:0,three:it.b.length>1,it,src,lost:-1,ni:0};quiet=talk.end;if(kind==='song'){lastSong=now;(WORLD.songs=WORLD.songs||[]).push({t:it.song,at:Date.now()});WORLD.songs=WORLD.songs.slice(-6);remember();record()}spoken++;if(kind==='vision'){crown={it:it.it,born:now+.3,gone:0};told(it)}if(kind==='cat'){lastCat=now;cat={it:it.it,say:it,until:talk.end+3.4,done:false};crown={it:it.it,born:now+.2,gone:0,k:-1}}return true}
function moment(st){ // when it feels like speaking
  const r=reads.get(st.n);
  if(st.first){minor=false;if(!st.own&&chance(.2))say('before',{gap:15,lead:.9});return}
  if(r&&r.w&&st.i===r.w.i&&say('ouch',{n:st.n,gap:11,lead:.3,only:true}))return;
  if(st.bits>7.2&&!st.own&&!st.end&&chance(.25)&&say('ouch',{gap:18,lead:.35}))return;
  if(!st.end)return;if(r&&r.it&&!r.it.g){lately.push(r.it);if(lately.length>4)lately.shift()}
  if(say('vision',{gap:3,only:true}))return;if(catReady()&&say('cat',{gap:4,lead:1.5,only:true}))return;if(say('crew',{gap:4,only:true}))return;if(say('judge',{gap:5,only:true}))return;if(now-lastInside>240&&say('inside',{gap:6,lead:.25,only:true})){lastInside=now;return}if(now-lastAir>180&&say('air',{gap:5,lead:0,only:true})){lastAir=now;return}if(now-lastSong>200&&say('song',{gap:6,lead:.25,only:true}))return;if(omen&&omen.due&&say('omen',{gap:3,only:true})){omen=null;return}
  if(minor&&chance(.6)&&say('minor',{gap:9,only:true}))return;if(say('end',{n:st.n,gap:7,only:true}))return;
  if(st.own){if(chance(.5))say(chance(.2)?'dream':'idle');return}if(r&&r.it&&!able&&chance(.7)&&r.it.r!==undefined&&say('news',{n:r.it.r,gap:8}))return;
  if(sum/cnt<2&&chance(.5)&&say('knew'))return;if(!(r&&r.it&&r.it.g))say(chance(.6)?'next':'idle')}
const raw=new Float32Array(BN),trace=(i=0)=>{const y=talk.it.see&&talk.it.see[i],f=(now-talk.at)*100*(talk.it.r||1)|0;if(!y){if(i||!vox)return[0];const r=vox.sampleRate,d=vox.getChannelData(0),o=(talk.it.a+f/100)*r|0;let e=0;for(let k=0;k<512;k++)e+=(d[o+k]||0)**2;
    for(let q=0;q<BN;q++){const h=130*Math.pow(52,q/(BN-1)),a=TAU*h/r;let c=0,s=0;for(let k=0;k<512;k++){const x=(d[o+k]||0)*(.5-.5*Math.cos(TAU*k/512));c+=x*Math.cos(a*k);s+=x*Math.sin(a*k)}raw[q]=255*clamp((20*Math.log10(Math.hypot(c,s)/128*Math.pow(h/400,.55)+1e-6)+52)/40,0,1)}return[Math.min(1,Math.sqrt(e/512)*5),raw]}return f<0||f>=y.F?[0]:[y.l[f]/255,y.b.subarray(f*BN,f*BN+BN)]};
const tint=(b,u)=>{if(!b)return .5;const x=clamp(u,0,1)*(BN-1),i=Math.min(BN-2,x|0);return(b[i]*(1-x+i)+b[i+1]*(x-i))/255};
function cast(){ // the shape of the voice: low sounds on one side, high sounds on the other. Every timbre leaves another body
  const [,b]=trace(),s=new Float32Array(S);for(let j=0;j<S;j++){const u=1-Math.abs(j-S/2)/(S/2);s[j]=.10+.26*lvl+(b?1.05*Math.pow(tint(b,u),2.4):.6)*Math.min(1,lvl*1.9)}return s}
const note=k=>{const s=new Float32Array(S);for(let j=0;j<S;j++){let d=Math.abs(j-(k+.5)*S/16);d=Math.min(d,S-d);s[j]=.15+.95*Math.exp(-d*d/9)}return s}; // one of sixteen directions
function lobes(){ // three voices, three sides. The one that disagrees is red. Two truths, two sides
  const N=talk.it.b.length;  const s=new Float32Array(S).fill(.12),red=new Float32Array(S),bad=talk.it.red;for(let k=0;k<N;k++){const c=(k+.5)*S/N,[,b]=trace(k);for(let j=0;j<S;j++){let d=Math.abs(j-c);d=Math.min(d,S-d);const g=Math.exp(-((d/S*TAU)**2)/.13)*Math.min(1,lv[k]*1.5);s[j]+=g*(.42+1.0*Math.pow(tint(b,d/13),2));if(k===bad)red[j]=Math.min(1,g*2.4)}}return{s,red}}
function speaking(dt){ // the body says it: murmur = every hair at once, voice = rings shaped by the sound
  if(now<talk.at){talk.f-=dt;if(talk.f<=0){talk.f=.075;for(let q=0;q<Q;q++)ht[q]=chance(.8)?.015+.2*Math.random()**2:0}return}
  if(!talk.on){talk.on=true;const mine_=words&&hold!==-1&&WORLD.say.find(l=>l.x===talk.text);if(mine_)write(mine_,(talk.end-now)*1000+1200);else if(words&&!reel||hold===-1){$('w1').textContent=talk.text;for(const i of ['w2','w3','w4'])$(i).textContent='';$('w').classList.add('on')}for(let q=0;q<Q;q++)if(hp[q]>.02)for(let i=0;i<4;i++){const e=radial(ang[q]),d=nrm(add(mul(e,.8),T,.8));speck(add(add(P,e,.3),d,.3+2*Math.pow(hp[q],.45)*Math.random()),mul(add(d,[Math.random()-.5,Math.random()-.5,Math.random()-.5],.9),.3+2.4*Math.random()**2),.1+.5*Math.random())}}
  const k=Math.min(1,dt*26);if(talk.three){let m=0;for(let i=0;i<talk.it.b.length;i++){const x=i===talk.lost?0:Math.min(1,trace(i)[0]*1.5);m=Math.max(m,x);lv[i]+=(x-lv[i])*k}lvl+=(m-lvl)*k}else lvl+=(trace()[0]-lvl)*k;ht.fill(.003+.05*lvl*lvl);
  if(now>talk.end){talk=null;lv.fill(0);if(crown&&!crown.gone&&!crown.it.cat)crown.gone=now+.5;if(words&&hold!==-1)$('w').classList.remove('on');if(cur){ht.set(cur.s);wait=Math.max(wait,.3)}}}
// ---------- your finger is foreseen too: three equal waits, and the mark comes before you
const agenda=[],later=(s,f)=>{const e={t:now+s,f};agenda.push(e);return e},forget=e=>{const i=agenda.indexOf(e);if(i>=0)agenda.splice(i,1)};
function guess(){taps.push(now);if(taps.length>5)taps.shift();const g=taps.slice(1).map((x,i)=>x-taps[i]).slice(-3),m=g.reduce((a,b)=>a+b,0)/3;const even=g.length===3&&m>.45&&m<5&&g.every(x=>Math.abs(x-m)<m*.2);fam=even?Math.min(1,fam+.55):0;lastTap=now;return even?m:0}
let fam=0,next=0,early=0,owed='',told_=-99,awaited=0,place=0;
// ---------- the finger: the only thing it does not expect
let hold=0,VP=null,eye=[0,0,9];
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?300:1)*(e.ctrlKey?.009:.0013))},{passive:false});
const down=new Map();let arm=0,span=0;const spread=()=>{const[a,b]=[...down.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1};
cv.addEventListener('pointermove',e=>{if(!down.has(e.pointerId))return;down.set(e.pointerId,[e.clientX,e.clientY]);if(down.size===2){const d=spread();zoom(Math.log(span/d));span=d}});
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();approach();curtain();down.set(e.pointerId,[e.clientX,e.clientY]);clearTimeout(arm);if(down.size>1){span=spread();lift();return}if(e.pointerType==='touch')arm=setTimeout(()=>press(e),75);else press(e)});
const mark=(j,f)=>{touch={j,k:0,fam:f};const loud=1-f;pullDir=radial(j/S*TAU);pull=1;if(loud>.05)echo(j);if(loud>.05){tone(58,.8*loud,1.3);tone(87,.4*loud,.9)}if(!calm)shake=.10*loud};
const press=e=>{$('more').open=false;$('tell').open=false;if(!VP)return;const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=1-(e.clientY-b.top)/b.height*2,as=b.width/b.height,pr=p=>{const z=VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15];return[(VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12])/z,(VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13])/z]},c=pr(P);let best=-9,bt=0;const vx=(x-c[0])*as,vy=y-c[1],vl=Math.hypot(vx,vy)||1;for(let i=0;i<S;i++){const q=pr(add(P,radial(i/S*TAU),.5)),d=((q[0]-c[0])*as*vx+(q[1]-c[1])*vy)/vl;if(d>best){best=d;bt=i}}
  if(crew)crew.presence({touch:{a:+(bt/S).toFixed(4),n:++mine}}).catch(()=>{});
  if(ears_)ears_.touch(+(bt/S).toFixed(3));blows.push(now);while(blows[0]<now-5)blows.shift();if(blows.length>11){blows.length=0;pound()}
  const beat=guess(),was=awaited;touches++;awaited=0;place=bt;forget(next);forget(early);
  if(cat&&!cat.done)decide();
  if(was)pull=.6;else mark(bt,fam); // foreseen: the mark is already there
  if(!hello)hello=1;else if(was){if(now-told_>7){owed='pre';told_=now}}else if(beat){early=later(beat-.38,()=>{mark(place,0);awaited=now+.38});next=later(beat-.30,()=>say('now',{gap:0,lead:0}))}else if(!cat&&chance(.75))say('touch',{gap:5,lead:.4});
  clearTimeout(hold);if(down.has(e.pointerId))hold=setTimeout(read,380);try{if(down.has(e.pointerId))cv.setPointerCapture(e.pointerId)}catch(_){}};
function read(){ // keep the finger down: the matrix in words
  hold=-1;$('w').classList.add('on');for(const i of ['w2','w3','w4'])$(i).textContent='';if(talk||now-quiet<1.5){$('w1').textContent=talk?talk.text:'…';return}
  $('w1').textContent=own?'It is dreaming: '+said.trim():said||' ';if(own)return;const s=said.replace(/\S*$/,'');wishes.set('hold',l=>{if(hold!==-1||talk)return;const back=s.trim().split(' ').slice(-2).join(' ');l.slice(0,3).forEach((t,i)=>{t=t.trim().replace(/[\s.,:;!?-]+$/,'');$('w'+(i+2)).textContent=t?(back?'… '+back+' ':'')+t+' …':''})});mind.postMessage({guess:{start:s,max:26,k:3,id:'hold'}})}
const lift=()=>{if(hold!==-1)clearTimeout(hold);hold=0;if(!(words&&talk&&talk.on))$('w').classList.remove('on')};for(const t of ['pointerup','pointercancel'])cv.addEventListener(t,e=>{down.delete(e.pointerId);lift()});cv.addEventListener('contextmenu',e=>e.preventDefault());
let leave=0;const show=(ms=3200)=>{document.body.classList.add('ui');clearTimeout(leave);if(ms)leave=setTimeout(()=>{if(!asking&&!$('more').open&&!$('tell').open)document.body.classList.remove('ui')},ms)};
addEventListener('pointermove',e=>{if(e.pointerType!=='touch')show()});addEventListener('pointerup',()=>show(5000));show(9000);
$('cc').addEventListener('click',()=>{words=!words;$('cc').textContent=words?'Hide words':'Show words';$('cc').setAttribute('aria-pressed',String(words));if(!words){$('w').classList.remove('on');curtain()}});
