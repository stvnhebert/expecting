# Puts the page together.   python3 src/build.py            the site, in this folder
#                           python3 src/build.py copy DIR   a copy that lives nowhere: no home, no network, one file more of text instead of two binary ones
import base64, os, re, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..'); r = lambda f: open(os.path.join(HERE, f), encoding='utf-8').read()
kind = 'copy' if len(sys.argv) > 1 and sys.argv[1] == 'copy' else 'site'; OUT = sys.argv[2] if kind == 'copy' else ROOT
keep, drop = ('SITE', 'COPY') if kind == 'site' else ('COPY', 'SITE'); head = re.sub(rf'<!--{drop}-->.*?<!--/{drop}-->\n?', '', r('head.html'), flags=re.S).replace(f'<!--{keep}-->', '').replace(f'<!--/{keep}-->', '')
form = open(os.path.join(ROOT, 'life', 'formula.mjs'), encoding='utf-8').read().replace('export ', ''); form = 'const {formula,glsl,FORGE}=(()=>{' + form[form.index('const F='):] + 'return{formula,glsl,FORGE}})();\n'
page = head + r('main_a.js') + r('main_b.js') + r('part_words.js') + form + r('part_kit.js') + r('part_body.js') + r('part_moult.js') + r('part_home.js') + r('main_c.js') + r('main_d.js') + r('main_e.js') + r('main_f.js') + r('part_live.js') + r('part_open.js') + r('part_meal.js') + r('part_whole.js') + r('part_till.js') + r('part_room.js') + r('main_g.js')
throat = r('speak.js').replace('/*FORMULA*/', form)
if kind == 'site':
    a = "bytes('voices.txt',524292),bytes('kitten.txt',24370878)"; assert throat.count(a) == 1; throat = throat.replace(a, "whole('voices.bin'),whole('kitten.onnx')")
    b = 'async function bytes(u,size)'; i = throat.index(b); j = throat.index('\n', throat.index('for(;;)', i)); k = throat.rindex('\n', 0, i)
    throat = throat[:i] + "async function whole(u){ // these two are heavy: once they have come, the browser keeps them\n  let box=null;try{box=await caches.open('expecting-throat-1');const hit=await box.match(u);if(hit)return new Uint8Array(await hit.arrayBuffer())}catch(_){}\n  const r=await ask(u),b=await r.arrayBuffer();try{if(box)await box.put(u,new Response(b.slice(0)))}catch(_){}return new Uint8Array(b)}" + throat[j:]
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(page); open(os.path.join(OUT, 'speak.js'), 'w', encoding='utf-8').write(throat); open(os.path.join(OUT, 'mind.js'), 'w', encoding='utf-8').write(r('mind.js'))
js = page[page.index('<script>\n{') + 8:page.rindex('</script>')]; open('/tmp/chk.js', 'w').write(js); print(kind, len(page), len(throat))
