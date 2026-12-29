const $=i=>document.getElementById(i),cv=$('c'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2;
const chance=p=>Math.random()<p,rnd=(a,b)=>a+(b-a)*Math.random(),one=a=>a[Math.random()*a.length|0],mixed=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),cap=s=>s[0].toUpperCase()+s.slice(1),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const keep={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){ // a browser that cannot draw its body shows a picture of it, and what it says, one sentence after the other
  const home_=document.querySelector('meta[name="expecting-home"]');for(const i of ['tell','s','cc'])$(i).hidden=true;document.body.classList.add('ui');
  if(!home_)$('w1').textContent='This page needs WebGL 2, and this browser does not have it.';else{cv.style.cssText+=';background:#05070d url(card.jpg) center/cover no-repeat';$('w2').textContent='This browser cannot draw its body. This is a picture of it.';
    fetch('self/now.json').then(r=>r.json()).then(j=>{const l=(j.say||[]).filter(x=>x&&x.k==='idle'&&x.x).map(x=>String(x.x));let k=0;const next=()=>{$('w1').textContent=l[k++%l.length]};if(l.length){next();setInterval(next,11000)}}).catch(()=>{})}
  $('w').classList.add('on')}else{
