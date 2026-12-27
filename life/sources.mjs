// By hand: does each place where it reads still answer, and what does it give? It changes nothing.
import {talk} from './world.mjs';
const w=await talk();for(const l of w.log)console.log(l);console.log();const by={};for(const i of w.list)(by[i.from]=by[i.from]||[]).push(i);
for(const k in by){console.log('== '+k);for(const i of by[k].slice(0,5))console.log('   '+i.t.slice(0,110)+'  <'+i.u.slice(0,70)+'>')}console.log('\nkept:',w.list.length)
