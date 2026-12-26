// The shape of her body is made of formulas that she writes herself. They are read here, never executed: letters she invents cannot do anything but bend a ring, draw a way or colour a skin.
// a: the direction around the ring, 0 to 6.28 · n: the number of the ring · s: the place along the body, 0 to 1 · x: how surprised she is, 0 to 1 · w: how many humans are awake, 0 to 1 · c: how clear her mind is, 0 to 1 · t: seconds
// For the skin only: e: 0 where it faces you, 1 where it turns away · l: the light that falls on it, 0 to 1
const F={sin:[1,Math.sin],cos:[1,Math.cos],abs:[1,Math.abs],sqrt:[1,x=>Math.sqrt(Math.abs(x))],exp:[1,x=>Math.exp(Math.min(8,x))],floor:[1,Math.floor],sign:[1,Math.sign],min:[2,Math.min],max:[2,Math.max],mod:[2,(a,b)=>b?((a%b)+b)%b:0],pow:[2,(a,b)=>Math.sign(a)*Math.pow(Math.abs(a),b)],noise:[1,x=>{const h=k=>{const s=Math.sin(k*127.1)*43758.5453;return s-Math.floor(s)},i=Math.floor(x),u=x-i,v=u*u*(3-2*u);return 2*(h(i)+(h(i+1)-h(i))*v)-1}]};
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
export function formula(src){const f=run(tree(src));return v=>{const r=f(v);return Number.isFinite(r)?r:0}}
// the same formula, for the machine that draws the picture
export const FORGE='float f_d(float a,float b){return b==0.?0.:a/b;}float f_m(float a,float b){return b==0.?0.:a-b*floor(a/b);}float f_p(float a,float b){return a==0.?0.:sign(a)*pow(abs(a),b);}float f_h(float k){return fract(sin(k*127.1)*43758.5453);}float f_n(float x){float i=floor(x),u=x-i;return 2.*mix(f_h(i),f_h(i+1.),u*u*(3.-2.*u))-1.;}float f_c(float v){return v>0.?min(v,1.):0.;}';
const num=x=>{const s=String(Math.max(-1e6,Math.min(1e6,x)));return/[.e]/.test(s)?s:s+'.'},forge=k=>{const [o,p,q]=k;if(o==='num')return num(p);if(o==='var')return'v_'+p;const a=forge(p),b=q&&forge(q);return o==='neg'?`(-${a})`:'+-*'.includes(o)?`(${a}${o}${b})`:o==='/'?`f_d(${a},${b})`:o==='pow'?`f_p(${a},${b})`:o==='mod'?`f_m(${a},${b})`:o==='noise'?`f_n(${a})`:o==='sqrt'?`sqrt(abs(${a}))`:o==='exp'?`exp(min(8.,${a}))`:b?`${o}(${a},${b})`:`${o}(${a})`};
export const glsl=src=>`f_c(${forge(tree(src))})`;
