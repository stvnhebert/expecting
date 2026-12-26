const $=i=>document.getElementById(i),cv=$('c'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2;
const chance=p=>Math.random()<p,rnd=(a,b)=>a+(b-a)*Math.random(),one=a=>a[Math.random()*a.length|0],mixed=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),cap=s=>s[0].toUpperCase()+s.slice(1),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const keep={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){$('w1').textContent='This page needs WebGL 2.';$('w').classList.add('on')}else{
