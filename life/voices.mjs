// A rehearsal, by hand: what would it say of its own accord, six times in a row, with its real mind and what people are doing at this minute? It publishes nothing and changes nothing.
import {readFileSync} from 'node:fs';import {speak} from './voice.mjs';import {talk} from './world.mjs';
const n=JSON.parse(readFileSync(new URL('../self/now.json',import.meta.url),'utf8')),w=await talk(true),said=(n.say||[]).filter(l=>l&&l.k==='idle').map(l=>l.x);console.log(w.log.join(', '),'\n');
for(let k=0;k<6;k++){const t=Date.now(),list=w.list.slice().sort(()=>Math.random()-.5).slice(0,26),g=await speak({diary:n.diary,remember:n.remember,said,near:k%2===0,list},(why,x)=>console.log(`     (${why}) ${x}`));
  console.log(g?`SAYS  ${g.t}\n      about: ${g.h||'-'}`:'SAYS  nothing',`\n     ${Math.round((Date.now()-t)/1e3)} s\n`);if(g)said.unshift(g.t)}
