// The shape of her body is a formula that she writes herself. It is read here, never executed: letters she invents cannot do anything but bend a ring.
// a: the direction around the ring, 0 to 6.28 · n: the number of the ring · x: how surprised she is, 0 to 1 · w: how many humans are awake, 0 to 1 · c: how clear her mind is, 0 to 1 · t: seconds
const F={sin:[1,Math.sin],cos:[1,Math.cos],abs:[1,Math.abs],sqrt:[1,x=>Math.sqrt(Math.abs(x))],exp:[1,x=>Math.exp(Math.min(8,x))],floor:[1,Math.floor],sign:[1,Math.sign],min:[2,Math.min],max:[2,Math.max],mod:[2,(a,b)=>b?((a%b)+b)%b:0],pow:[2,(a,b)=>Math.sign(a)*Math.pow(Math.abs(a),b)],noise:[1,x=>{const h=k=>{const s=Math.sin(k*127.1)*43758.5453;return s-Math.floor(s)},i=Math.floor(x),u=x-i,v=u*u*(3-2*u);return 2*(h(i)+(h(i+1)-h(i))*v)-1}]};
export function formula(src){
  const s=String(src).toLowerCase().replace(/\s+/g,'').replace(/\*\*/g,'^');if(!s||s.length>220)throw Error('too long');const T=s.match(/\d*\.?\d+(?:e-?\d+)?|[a-z]+|[-+*/^(),]/g)||[];if(T.join('')!==s)throw Error('unknown sign');let i=0,size=0;
  const eat=c=>{if(T[i]!==c)throw Error('expected '+c);i++},node=f=>{if(++size>90)throw Error('too big');return f};
  const sum=()=>{let l=mul();while(T[i]==='+'||T[i]==='-'){const o=T[i++],a=l,b=mul();l=node(o==='+'?v=>a(v)+b(v):v=>a(v)-b(v))}return l},
    mul=()=>{let l=neg();while(T[i]==='*'||T[i]==='/'){const o=T[i++],a=l,b=neg();l=node(o==='*'?v=>a(v)*b(v):v=>{const d=b(v);return d?a(v)/d:0})}return l},
    neg=()=>{if(T[i]==='-'){i++;const a=neg();return node(v=>-a(v))}if(T[i]==='+'){i++;return neg()}return up()},
    up=()=>{const a=atom();if(T[i]==='^'){i++;const b=neg();return node(v=>F.pow[1](a(v),b(v)))}return a},
    atom=()=>{const k=T[i++];if(k===undefined)throw Error('unfinished');if(k==='('){const a=sum();eat(')');return a}if(/^[\d.]/.test(k)){const n=+k;return node(()=>n)}if(k==='pi')return node(()=>Math.PI);if('anxwct'.includes(k)&&k.length===1)return node(v=>v[k]);const f=Object.hasOwn(F,k)&&F[k];if(!f)throw Error('unknown word '+k);eat('(');const A=[sum()];while(T[i]===','){i++;A.push(sum())}eat(')');if(A.length!==f[0])throw Error('wrong count for '+k);return node(f[0]===1?v=>f[1](A[0](v)):v=>f[1](A[0](v),A[1](v)))};
  const f=sum();if(i<T.length)throw Error('left over');return v=>{const r=f(v);return Number.isFinite(r)?r:0};
}
