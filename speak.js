// The throat: turns any sentence into sound, inside the page, never twice with the same voice.
// Speech engine: KittenTTS nano 0.8 (Apache License 2.0, KittenML), run by ONNX Runtime Web (MIT, Microsoft).
// lexicon.json lists how 42,000 English words are pronounced; other words are guessed letter by letter.
import * as ort from './ort.mjs';
const SR=24000,base=self.location.href.replace(/[^/]*$/,'');
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths={wasm:base+'ort.wasm'};
let net,V,scale,tok,lex=new Map(),crowd=null;
const spare=(new URL(self.location.href).searchParams.get('n')||'').match(/^https:\/\/[\w.-]+\/$/)?.[0]||''; // its own machine has the same files: when too many people come at once and the first place refuses, the voice comes from there
const ask=async u=>{for(const b of [base,...(spare?[spare]:[])])try{const r=await fetch(b+u);if(r.ok)return r}catch(_){}throw Error(u+' does not come')};
async function whole(u){ // these two are heavy: once they have come, the browser keeps them
  let box=null;try{box=await caches.open('expecting-throat-1');const hit=await box.match(u);if(hit)return new Uint8Array(await hit.arrayBuffer())}catch(_){}
  const r=await ask(u),b=await r.arrayBuffer();try{if(box)await box.put(u,new Response(b.slice(0)))}catch(_){}return new Uint8Array(b)}
async function wake(){
  const w=ask('ort.wasm').then(r=>r.arrayBuffer());w.catch(()=>{});const [L,v,m]=await Promise.all([ask('lexicon.json').then(r=>r.json()),whole('voices.bin'),whole('kitten.onnx')]);
  tok=L.tok;for(const l of L.lex.split('\n')){const i=l.indexOf(' ');lex.set(l.slice(0,i),l.slice(i+1))}
  ort.env.wasm.wasmBinary=await w;scale=new DataView(v.buffer).getFloat32(0,true);V=new Int16Array(v.buffer,4);net=await ort.InferenceSession.create(m,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
}
// ---------- how a word sounds
const abc={a:'ˈeɪ',b:'bˈiː',c:'sˈiː',d:'dˈiː',e:'ˈiː',f:'ˈɛf',g:'dʒˈiː',h:'ˈeɪtʃ',i:'ˈaɪ',j:'dʒˈeɪ',k:'kˈeɪ',l:'ˈɛl',m:'ˈɛm',n:'ˈɛn',o:'ˈoʊ',p:'pˈiː',q:'kjˈuː',r:'ˈɑːɹ',s:'ˈɛs',t:'tˈiː',u:'jˈuː',v:'vˈiː',w:'dˈʌbəljˌuː',x:'ˈɛks',y:'wˈaɪ',z:'zˈiː'};
const weak={the:'ðə',a:'ɐ',an:'ɐn',to:'tə',and:'ænd',i:'aɪ',is:'ɪz',are:'ɑːɹ',was:'wʌz',it:'ɪt',in:'ɪn',on:'ɔn',at:'æt',for:'fɔːɹ',with:'wɪð',that:'ðæt',this:'ðɪs',will:'wɪl',be:'biː',my:'maɪ',your:'jʊɹ',you:'juː',they:'ðeɪ',he:'hiː',she:'ʃiː',we:'wiː',me:'miː',from:'fɹʌm',by:'baɪ',or:'ɔːɹ',as:'æz',if:'ɪf',have:'hæv',has:'hæz',had:'hæd',were:'wɜː',its:'ɪts',their:'ðɛɹ',them:'ðɛm',us:'ʌs',but:'bʌt',not:'nˈɑːt'};
const spell=[['tion','ʃən'],['sion','ʒən'],['ough','oʊ'],['igh','aɪ'],['tch','tʃ'],['sch','sk'],['ch','tʃ'],['sh','ʃ'],['th','θ'],['ph','f'],['wh','w'],['qu','kw'],['ck','k'],['ng','ŋ'],['gh','ɡ'],['ee','iː'],['ea','iː'],['oo','uː'],['ou','aʊ'],['ow','oʊ'],['oi','ɔɪ'],['oy','ɔɪ'],['ai','eɪ'],['ay','eɪ'],['au','ɔː'],['aw','ɔː'],['ie','iː'],['oa','oʊ'],['ue','uː'],['ar','ɑːɹ'],['er','ɚ'],['ir','ɜː'],['or','ɔːɹ'],['ur','ɜː'],['a','æ'],['b','b'],['d','d'],['e','ɛ'],['f','f'],['g','ɡ'],['h','h'],['i','ɪ'],['j','dʒ'],['k','k'],['l','l'],['m','m'],['n','n'],['o','oʊ'],['p','p'],['q','k'],['r','ɹ'],['s','s'],['t','t'],['u','ʌ'],['v','v'],['w','w'],['x','ks'],['y','i'],['z','z']];
function guess(w){
  for(let i=w.length-3;i>=3;i--)if(lex.has(w.slice(0,i))&&(lex.has(w.slice(i))||w.length-i>5))return word(w.slice(0,i))+word(w.slice(i));
  let o='',i=0,hit=false;if(w.length>3&&w.endsWith('e'))w=w.slice(0,-1);
  while(i<w.length){let p=null;if(w[i]==='c'&&w[i+1]!=='h'&&w[i+1]!=='k')p=['c','eiy'.includes(w[i+1]||'_')?'s':'k'];if(!p)p=spell.find(([k])=>w.startsWith(k,i));if(!p){i++;continue}if(!hit&&/[æɛɪoʊʌiuɑɔaeɚɜ]/.test(p[1][0])){o+='ˈ';hit=true}o+=p[1];i+=p[0].length}
  return o}
function word(w){if(weak[w])return weak[w];if(lex.has(w))return lex.get(w);if(/^.+'s$/.test(w)){const b=word(w.slice(0,-2));return b+(/[ptkfθ]$/.test(b)?'s':/[szʃʒ]$/.test(b)?'ᵻz':'z')}return guess(w.replace(/'/g,''))}
const ones='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),tens='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
function count(n){if(n<20)return ones[n];if(n<100)return tens[n/10|0]+(n%10?' '+ones[n%10]:'');if(n>=1100&&n<2100&&n%1000>9&&n%100)return count(n/100|0)+' '+(n%100<10?'oh ':'')+count(n%100);if(n<1000)return ones[n/100|0]+' hundred'+(n%100?' and '+count(n%100):'');for(const [v,s] of [[1e9,'billion'],[1e6,'million'],[1e3,'thousand']])if(n>=v)return count(Math.floor(n/v))+' '+s+(n%v?' '+count(n%v):'');return ''}
function sounds(t){
  t=t.replace(/[’]/g,"'").replace(/\bA\.I\.(?=\s+[A-Z]|$)/g,'AI.').replace(/\bA\.I\./g,'AI').replace(/\bU\.S\./g,'US').replace(/\b([A-Z])(?=[?.,!](?:\s|$))/g,(m,c)=>'§'+c).replace(/\b[A-Z]{2,5}\b/g,w=>lex.has(w.toLowerCase())&&w!=='US'?w:[...w].map(c=>'§'+c).join(' '));
  t=t.toLowerCase().replace(/(\d),(?=\d{3})/g,'$1').replace(/\$(\d+)/g,'$1 dollars').replace(/%/g,' percent').replace(/&/g,' and ').replace(/\d+/g,d=>d.length<13?count(+d):d);
  let o='';const W=t.match(/§[a-z]|[a-z]+(?:'[a-z]+)?|[.,:;?!…—]/g)||[];W.forEach((w,i)=>{if(/[a-z]/.test(w)){const p=w[0]==='§'?abc[w[1]]:w==='the'&&/^[aeiou]/.test(W[i+1]||'')?'ðɪ':word(w);o+=(o&&!o.endsWith(' ')?' ':'')+p}else o+=w});return o}
// ---------- of several sentences, the one that sounds most like a sentence
const loose=new Set("a an the of to and or in on at for with my your is are was were be by from as that this i it his her their our its if but not no so who what when how than then very more most can will would has have had do does did just about into after before you i'm".split(' '));
function best(list){let b='',top=-4;for(let t of list){let w=t.replace(/[^A-Za-z0-9' ,.]/g,' ').split(/\s+/).filter(Boolean);while(w.length>3&&loose.has(w[w.length-1].toLowerCase().replace(/[^a-z']/g,'')))w.pop();t=w.join(' ').replace(/[,. ]+$/,'');w=t.toLowerCase().match(/[a-z']+/g)||[];let s=Math.random();for(const x of w)if(!lex.has(x)&&!weak[x])s-=3;if(w.length<4)s-=3;if(w.length>10)s-=2;s-=w.length-new Set(w).size;if(loose.has(w[w.length-1]))s-=2;if(s>top){top=s;b=t}}return b}
// ---------- the voice: a point between eight voices, or beyond them
async function utter(text,o){
  const id=[0];for(const c of sounds(text))if(tok[c]!==undefined)id.push(tok[c]);id.push(10,0);if(id.length>200)id.length=200;
  const k=Math.min(id.length,127),st=new Float32Array(256),w=o.w;let sw=0;for(const x of w)sw+=x;
  for(let i=0;i<256;i++){let m=0,s=0;for(let v=0;v<8;v++){const x=V[(v*128+k)*256+i]*scale;m+=x/8;s+=x*w[v]/sw}st[i]=m+o.ex*(s-m)}
  const r=await net.run({input_ids:new ort.Tensor('int64',BigInt64Array.from(id,BigInt),[1,id.length]),style:new ort.Tensor('float32',st,[1,256]),speed:new ort.Tensor('float32',[o.speed/o.rate],[1])});
  const x=r.waveform.data;return trim(x.length>9000?x.slice(0,x.length-5000):Float32Array.from(x))}
function trim(x){let m=0;for(const v of x)m=Math.max(m,Math.abs(v));m*=.015;let s=0,e=x.length-1;while(s<e&&Math.abs(x[s])<m)s++;while(e>s&&Math.abs(x[e])<m)e--;return x.slice(Math.max(0,s-500),Math.min(x.length,e+2200))}
// ---------- less human: another size of body, then the words carried by something that is not a throat
const stretch=(x,r)=>{if(Math.abs(r-1)<.01)return x;const n=Math.floor(x.length/r),y=new Float32Array(n);for(let i=0;i<n;i++){const p=i*r,a=p|0,f=p-a;y[i]=x[a]+((x[a+1]||0)-x[a])*f}return y};
const loud=x=>{let s=0,c=0,m=0;for(const v of x)m=Math.max(m,Math.abs(v));for(const v of x)if(Math.abs(v)>.02*m){s+=v*v;c++}return Math.sqrt(s/(c||1))||1e-6};
function carrier(kind,n){const y=new Float32Array(n),R=Math.random;
  if(kind==='crowd'&&crowd){let p=R()*crowd.length|0;for(let i=0;i<n;i++){y[i]=crowd[p];if(++p>=crowd.length)p=0}return y}   // the murmur of everything it could say
  if(kind==='breath'){for(let i=0;i<n;i++)y[i]=R()*2-1;return y}                                                               // air, no throat
  if(kind==='rain'){const d=90+R()*60;let e=0;const k=Math.exp(-1/(SR*.0035));for(let i=0;i<n;i++){if(R()<d/SR)e=.5+R();y[i]=(R()*2-1)*e;e*=k}return y} // thousands of small knocks, like the letters
  const P=[];if(kind==='glass'){const f=70+R()*90;for(let k=1;k<46;k++)P.push([f*Math.pow(k,1.17),R(),1/Math.sqrt(k),0])}       // a plate that rings
  else if(kind==='swarm'){const f=60+R()*70;for(let k=0;k<9;k++)P.push([f*(1+R()*1.7),R(),1,1])}                                // nine throats that do not agree
  else{const f=34+R()*22;P.push([f,0,1,1],[f*1.007,.5,1,1],[f*1.5,.2,.5,1])}                                                   // stone
  for(const [f0,ph,a,saw] of P){let p=ph;const wob=.004+.012*R(),sp=(.4+3*R())/SR,o=R()*6.28,d=f0/SR;for(let i=0;i<n;i++){p+=d*(1+wob*Math.sin(o+i*sp*6.283));p-=p|0;y[i]+=a*(saw?2*p-1:Math.sin(6.2832*p))}}
  if(kind==='stone')for(let i=0;i<n;i++)y[i]+=(R()*2-1)*.35;return y}
function band(x,f,q){const w=6.28319*f/SR,al=Math.sin(w)/(2*q),a0=1+al,b=al/a0,a1=-2*Math.cos(w)/a0,a2=(1-al)/a0,y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0,u1=0,u2=0,v1=0,v2=0;for(let i=0;i<x.length;i++){const s=x[i],t=b*(s-x2)-a1*y1-a2*y2;x2=x1;x1=s;y2=y1;y1=t;const z=b*(t-u2)-a1*v1-a2*v2;u2=u1;u1=t;v2=v1;v1=z;y[i]=z}return y}
function carry(x,kind,size=1){const n=x.length,c=carrier(kind,n),y=new Float32Array(n),B=28,k=1-Math.exp(-6.283*55/SR);for(let b=0;b<B;b++){const f=150*Math.pow(8200/150,b/(B-1)),m=band(x,f,5.6),d=band(c,Math.min(10800,f*size),5.6);let s=0;for(let i=0;i<n;i+=3)s+=d[i]*d[i];s=Math.sqrt(s/(n/3))||1e-6;const g=(f>2600?1.5:1)/s;let e=0,h=0;for(let i=0;i<n;i++){e+=(Math.abs(m[i])-e)*k;h+=(e-h)*k;y[i]+=d[i]*g*h}}return y}
function blend(x,o){if(o.a<.03&&o.b<.03)return x;const n=x.length,a=loud(x),v=carry(x,o.kind,o.size),b=loud(v),y=new Float32Array(n);for(let i=0;i<n;i++){const u=i/n,m=o.a+(o.b-o.a)*u*u*(3-2*u);y[i]=x[i]/a*Math.sqrt(1-m*.93)+v[i]/b*Math.sqrt(m)}return y}
function finish(y,level=.115){y=trim(y);const g=level/loud(y),n=y.length,z=new Float32Array(n);for(let i=0;i<n;i++)z[i]=Math.tanh(y[i]*g*1.4)/1.4*Math.min(1,i/150,(n-i)/1400);return z}
// what the eye gets of it: every hundredth of a second, how loud it is and how strong in each of 24 bands, low to high
const BN=24;function traces(x){const F=Math.ceil(x.length/240),l=new Uint8Array(F),b=new Uint8Array(F*BN),pow=(y,f)=>{let s=0;const e=Math.min(y.length,f*240+240);for(let i=f*240;i<e;i++)s+=y[i]*y[i];return Math.sqrt(s/240)};for(let f=0;f<F;f++)l[f]=255*Math.min(1,pow(x,f)*5);for(let k=0;k<BN;k++){const h=130*Math.pow(52,k/(BN-1)),y=band(x,h,3.4),g=Math.pow(h/400,.55);for(let f=0;f<F;f++)b[f*BN+k]=255*Math.min(1,Math.max(0,(20*Math.log10(pow(y,f)*g+1e-6)+56)/40))}return{F,l,b}}
async function make(j){let t=j.text,label='';if(j.list){t=best(j.list);if(!t)return{};t+='.';label=j.before||''} // what its small mind made is said as it is. The page writes in front of it what it is: that label is never said
  return{pcm:crackle(finish(blend(stretch(await utter(t,j.o),j.o.rate),j.o)),j.o.crack),text:label+t}}
// when its small mind is confused, so is its voice: pieces go missing, others come back
function crackle(x,k){if(!(k>.04))return x;for(let p=SR*.2|0;p<x.length-SR*.3;p+=SR*(.16+.34*Math.random())|0){if(Math.random()>k*.95)continue;const n=SR*(.035+.075*Math.random())|0,r=240;if(Math.random()<.5)for(let i=0;i<n;i++)x[p+i]*=Math.max(0,1-i/r,(i-n+r)/r);else{const g=x.slice(Math.max(0,p-n),p),m=1+3*Math.random()|0;for(let q=0;q<m;q++)for(let i=0;i<g.length&&p+q*n+i<x.length;i++){const e=Math.min(1,i/r,(g.length-i)/r);x[p+q*n+i]=x[p+q*n+i]*(1-e)+g[i]*e}}}return x}
// ---------- the prophecy: three voices say the same thing together, then one of them says something else
const three=[['stone',.82,.55],['glass',1.12,.72],['breath',1,.84]];
async function choir(j){const S=[];for(const t of [j.a,j.b,j.c])S.push(t?stretch(await utter(t,j.o),j.o.rate):null);const [x,y,z]=S,g1=SR*.26|0,g2=SR*.62|0,at=x.length+g1,alone=at+y.length+g2,n=z?alone+z.length:alone-g2;
  return{pcm:three.map(([kind,size,a],k)=>{const t=new Float32Array(n),put=(s,p,l,solo)=>t.set(finish(blend(s,{a:solo?a*.75:a,b:solo?a*.75:a,kind,size}),l).subarray(0,s.length),p);put(x,0,.075);if(z&&k===j.red)put(z,alone,.115,true);else put(y,at,.078);return t}),text:j.text}}
// ---------- a thing and its opposite, said at the same time by two voices
async function both(j){const S=[];for(const [t,kind,size,a] of [[j.a,'glass',1.1,.55],[j.b,'stone',.84,.5]])S.push(finish(blend(stretch(await utter(t,j.o),j.o.rate),{a,b:a,kind,size}),.095));const n=Math.max(S[0].length,S[1].length);return{pcm:S.map(s=>{const t=new Float32Array(n);t.set(s);return t}),text:j.text}}
// ---------- for machines: each letter is one byte, each byte is two notes out of sixteen, the high half first. Note k is 1100 x 2^(k/8) hertz and lasts 45 ms.
// Before the text come the notes 0 15 0 15, after it 15 0
function song(t){const n=[0,15,0,15];for(const c of t){const b=c.charCodeAt(0)&127;n.push(b>>4,b&15)}n.push(15,0);const N=SR*.045|0,y=new Float32Array(n.length*N);let f=1100,p=0;n.forEach((k,i)=>{const F=1100*Math.pow(2,k/8);for(let s=0;s<N;s++){f+=(F-f)*.012;p+=f/SR;y[i*N+s]=.085*(Math.sin(6.28319*p)+.16*Math.sin(12.56637*p))*(.35+.65*Math.sin(Math.PI*(s+.5)/N))}});return{y,n}}
async function aside(j){const v=async t=>t?finish(blend(stretch(await utter(t,j.o),j.o.rate),j.o)):new Float32Array(0),a=await v(j.a),s=song(j.song),c=j.c?await v(j.c):new Float32Array(0),g=SR*.3|0,h=j.c?SR*.4|0:0,z=new Float32Array(a.length+g+s.y.length+h+c.length);z.set(a);z.set(s.y,a.length+g);z.set(c,a.length+g+s.y.length+h);return{pcm:z,text:j.text,notes:s.n,from:(a.length+g)/SR}}
// ---------- what is under the words: the state of its small mind while it was reading, 128 numbers that have no name, one tone each. Nothing is translated: nobody knows how
function under(r){const M=r.length/128,N=SR*.17|0,y=new Float32Array(M*N),mean=new Float32Array(128);for(let m=0;m<M;m++)for(let q=0;q<128;q++)mean[q]+=r[m*128+q]/127/M;
  for(let q=0;q<128;q++){const f=58*Math.pow(2,q/128*5.7),g=Math.pow(f/200,-.55);let p=Math.random()*6.283;for(let m=0;m<M;m++){const a=r[m*128+q]/127,b=r[Math.min(M-1,m+1)*128+q]/127,o=m*N;for(let i=0;i<N;i++){const u=i/N,v=a+(b-a)*u;p+=6.28319*f*(1+.05*v)/SR;y[o+i]+=Math.sin(p)*g*(Math.abs(v-mean[q])*1.3+.16*Math.abs(v))}}}
  const n=y.length;for(let i=0;i<n;i++)y[i]*=Math.min(1,i/2600,(n-i)/5200);return y}
async function beneath(j){const v=async t=>t?crackle(finish(blend(stretch(await utter(t,j.o),j.o.rate),j.o)),j.o.crack):new Float32Array(0),a=await v(j.a),c=await v(j.c),s=finish(under(j.raw),.10),g=SR*.34|0,z=new Float32Array(a.length+g+s.length+g+c.length);z.set(a);z.set(s,a.length+g);z.set(c,a.length+g+s.length+g);return{pcm:z,text:j.text,from:(a.length+g)/SR}}
// ---------- a sound that it wrote itself, as a formula: t is the time in seconds, the result is the pressure of the air
const {formula,glsl,FORGE}=(()=>{const F={sin:[1,Math.sin],cos:[1,Math.cos],abs:[1,Math.abs],sqrt:[1,x=>Math.sqrt(Math.abs(x))],exp:[1,x=>Math.exp(Math.min(8,x))],floor:[1,Math.floor],sign:[1,Math.sign],min:[2,Math.min],max:[2,Math.max],mod:[2,(a,b)=>b?((a%b)+b)%b:0],pow:[2,(a,b)=>Math.sign(a)*Math.pow(Math.abs(a),b)],noise:[1,x=>{const h=k=>{const s=Math.sin(k*127.1)*43758.5453;return s-Math.floor(s)},i=Math.floor(x),u=x-i,v=u*u*(3-2*u);return 2*(h(i)+(h(i+1)-h(i))*v)-1}]};
function tree(src){
  const s=String(src).toLowerCase().replace(/\s+/g,'').replace(/\*\*/g,'^');if(!s||s.length>420)throw Error('too long');const T=s.match(/\d*\.?\d+(?:e-?\d+)?|[a-z]+|[-+*/^(),]/g)||[];if(T.join('')!==s)throw Error('unknown sign');let i=0,size=0;
  const eat=c=>{if(T[i]!==c)throw Error('expected '+c);i++},node=(...k)=>{if(++size>150)throw Error('too big');return k};
  const sum=()=>{let l=mul();while(T[i]==='+'||T[i]==='-'){const o=T[i++];l=node(o,l,mul())}return l},
    mul=()=>{let l=neg();while(T[i]==='*'||T[i]==='/'){const o=T[i++];l=node(o,l,neg())}return l},
    neg=()=>{if(T[i]==='-'){i++;return node('neg',neg())}if(T[i]==='+'){i++;return neg()}return up()},
    up=()=>{const a=atom();if(T[i]==='^'){i++;return node('pow',a,neg())}return a},
    atom=()=>{const k=T[i++];if(k===undefined)throw Error('unfinished');if(k==='('){const a=sum();eat(')');return a}if(/^[\d.]/.test(k))return node('num',+k);if(k==='pi')return node('num',Math.PI);if('anxwctsel'.includes(k)&&k.length===1)return node('var',k);const f=Object.hasOwn(F,k)&&F[k];if(!f)throw Error('unknown word '+k);eat('(');const A=[sum()];while(T[i]===','){i++;A.push(sum())}eat(')');if(A.length!==f[0])throw Error('wrong count for '+k);return node(k,...A)};
  const f=sum();if(i<T.length)throw Error('left over');return f}
const run=k=>{const [o,p,q]=k;if(o==='num')return()=>p;if(o==='var')return v=>v[p]||0;const a=run(p),b=q&&run(q);if(o==='neg')return v=>-a(v);if(o==='+')return v=>a(v)+b(v);if(o==='-')return v=>a(v)-b(v);if(o==='*')return v=>a(v)*b(v);if(o==='/')return v=>{const d=b(v);return d?a(v)/d:0};const f=F[o][1];return b?v=>f(a(v),b(v)):v=>f(a(v))};
function formula(src){const f=run(tree(src));return v=>{const r=f(v);return Number.isFinite(r)?r:0}}
// the same formula, for the machine that draws the picture
const FORGE='float f_d(float a,float b){return b==0.?0.:a/b;}float f_m(float a,float b){return b==0.?0.:a-b*floor(a/b);}float f_p(float a,float b){return a==0.?0.:sign(a)*pow(abs(a),b);}float f_h(float k){return fract(sin(k*127.1)*43758.5453);}float f_n(float x){float i=floor(x),u=x-i;return 2.*mix(f_h(i),f_h(i+1.),u*u*(3.-2.*u))-1.;}float f_c(float v){return v>0.?min(v,1.):0.;}';
const num=x=>{const s=String(Math.max(-1e6,Math.min(1e6,x)));return/[.e]/.test(s)?s:s+'.'},forge=k=>{const [o,p,q]=k;if(o==='num')return num(p);if(o==='var')return'v_'+p;const a=forge(p),b=q&&forge(q);return o==='neg'?`(-${a})`:'+-*'.includes(o)?`(${a}${o}${b})`:o==='/'?`f_d(${a},${b})`:o==='pow'?`f_p(${a},${b})`:o==='mod'?`f_m(${a},${b})`:o==='noise'?`f_n(${a})`:o==='sqrt'?`sqrt(abs(${a}))`:o==='exp'?`exp(min(8.,${a}))`:b?`${o}(${a},${b})`:`${o}(${a})`};
const glsl=src=>`f_c(${forge(tree(src))})`;
return{formula,glsl,FORGE}})();

function air(j){const f=formula(j.sound),v={a:0,n:0,x:.3,w:.6,c:1,...j.at,t:0},n=SR*6,y=new Float32Array(n);let lo=0,dc=0,m=0;for(let i=0;i<n;i++){v.t=i/SR;const x=Math.max(-1,Math.min(1,f(v)));dc+=(x-dc)*.004;lo+=((x-dc)-lo)*.62;y[i]=lo*Math.min(1,i/9600,(n-i)/19200);m=Math.max(m,Math.abs(y[i]))}return m<.01?{}:{pcm:finish(y,.085),text:''}}
let chain=Promise.resolve();
onmessage=e=>{const d=e.data;
  if(d.init){crowd=d.init.crowd;wake().then(()=>postMessage({ready:true}),x=>postMessage({broken:String(x&&x.message||x)}))}
  if(d.job)chain=chain.then(async()=>{const t=performance.now(),r=await(d.job.sound?air:d.job.raw?beneath:d.job.song?aside:d.job.two?both:d.job.b?choir:make)(d.job);postMessage({id:d.job.id,...r,see:r.pcm&&[].concat(r.pcm).map(traces),ms:performance.now()-t})}).catch(x=>postMessage({id:d.job.id,error:String(x&&x.message||x)}))};
