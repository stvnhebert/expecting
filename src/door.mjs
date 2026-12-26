// The private door of the one who keeps it. alone.bin holds a small program that only his key can read: with it he speaks with its large mind, alone. It changes nothing for anybody else.
//   node src/door.mjs seal KEY program.js alone.bin        node src/door.mjs open KEY alone.bin program.js
import {readFileSync,writeFileSync} from 'node:fs';import {webcrypto as c} from 'node:crypto';
const [how,key,from,to]=process.argv.slice(2),k=await c.subtle.importKey('raw',await c.subtle.digest('SHA-256',new TextEncoder().encode(key)),'AES-GCM',false,['encrypt','decrypt']),b=new Uint8Array(readFileSync(from));
if(how==='seal'){const iv=c.getRandomValues(new Uint8Array(12));writeFileSync(to,Buffer.concat([iv,new Uint8Array(await c.subtle.encrypt({name:'AES-GCM',iv},k,b))]))}else writeFileSync(to,new Uint8Array(await c.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k,b.subarray(12))));
