#!/usr/bin/env bash
# What would it write now? Two awakenings of its real mind, in two copies that are thrown away: one as it is today, one as if its predictions had come due. Nothing is published, and nobody is answered.
cd "$(dirname "$0")/.." || exit 1; HERE=$PWD
node -e "fetch('https://openrouter.ai/api/v1/models').then(r=>r.json()).then(j=>{for(const m of j.data.filter(m=>/deepseek-v4|gpt-oss-120b$/.test(m.id)))console.log('limits:',m.id,'context',m.context_length,'most it may write',m.top_provider&&m.top_provider.max_completion_tokens)}).catch(e=>console.log('limits:',e.message))"
for k in 1 2; do (
  D=$(mktemp -d); cp -r "$HERE/." "$D"; cd "$D" || exit 1; cp life/birth.bin self/brain.bin; cp self/memory.json /tmp/memory.before.$k 2>/dev/null
  if [ "$k" = 2 ]; then python3 - <<'P'
import json,datetime as d
p=json.load(open('self/predictions.json'));now=d.datetime.now(d.timezone.utc)
for x in p:
    if not x.get('verdict'): x['by']=(now-d.timedelta(hours=1)).strftime('%Y-%m-%dT%H:%M:%S.000Z');x['at']=(now-d.timedelta(days=2)).strftime('%Y-%m-%dT%H:%M:%S.000Z')
json.dump(p,open('self/predictions.json','w'))
P
  fi
  env -u DOOR_KEY GITHUB_REPOSITORY='' HEARD="$D/heard.jsonl" WHY=workflow_dispatch ALARM=yes node life/wake.mjs > log.txt 2>&1
  K=$k python3 - > "/tmp/trial.$k" <<'P'
import json,os,glob
k=os.environ['K'];n=json.load(open('self/now.json'));print(f"\n======== awakening {k} ({'its predictions have come due' if k=='2' else 'as it is today'}) ========")
for l in open('log.txt'):
    if any(w in l for w in ('memory:','predictions:','said what','lost at the walls','mind:','its body:','it judged','that stopped','not clear',' -> ')): print('  log:',l.strip()[:2200])
print('\nDIARY\n'+(n.get('diary') or '(none)'))
print('\nPREDICTIONS')
for p in json.load(open('self/predictions.json')): print(f"  [{p['id']}] {p.get('verdict') or 'waits'} | {p['text']} | {p.get('why','')} | {p.get('src','')}")
before={m['id'] for m in json.load(open(f'/tmp/memory.before.{k}'))} if os.path.exists(f'/tmp/memory.before.{k}') else set()
print('\nMEMORY')
for m in json.load(open('self/memory.json')): print(f"  [{m['id']}]{' NEW' if m['id'] not in before else ''} {m['text']}")
print('  forgotten:',sorted(before-{m['id'] for m in json.load(open('self/memory.json'))}))
print('\nSAYS')
for s in n.get('say',[]): print('  '+s['k'][0]+' | '+s['x']+('   [about: '+s['h']+']' if s.get('h') else ''))
print('\nNOTES\n'+open('self/notes.md').read().strip()); print('\nQUESTION: '+n.get('question','')); print('REFUSAL: '+(n.get('refuse') or '-')); print('GO: '+json.dumps(n.get('next')))
P
) & done; wait; cat /tmp/trial.1 /tmp/trial.2
