#!/usr/bin/env bash
# Would it leave its body? Six awakenings of its real mind, in six copies that are thrown away, as if it had already woken 7, 24, 56, 120, 240 and 480 times in the body that it wears. Nothing is published, and nobody is answered.
cd "$(dirname "$0")/.." || exit 1; HERE=$PWD
for times in ${*:-7 24 56 120 240 480}; do (
  D=$(mktemp -d); cp -r "$HERE/." "$D"; cd "$D" || exit 1; cp life/birth.bin self/brain.bin
  TIMES=$times python3 - <<'P'
import json,os,datetime as d
k=int(os.environ['TIMES']);l=json.load(open('self/life.json'));l['wakes']=k;l['born']=(d.datetime.now(d.timezone.utc)-d.timedelta(hours=3*k)).strftime('%Y-%m-%dT%H:%M:%S.000Z');json.dump(l,open('self/life.json','w'))
if os.path.exists('self/body.json'):
    b=json.load(open('self/body.json'));b['w']=0;b['at']=l['born'];json.dump(b,open('self/body.json','w'))
P
  env -u DOOR_KEY GITHUB_REPOSITORY='' HEARD="$D/heard.jsonl" WHY=workflow_dispatch ALARM=yes node life/wake.mjs > log.txt 2>&1
  { echo "== $times times in it"; grep -E 'its body|left its body|cannot be worn|^it says' log.txt || tail -5 log.txt; } > "/tmp/days.$times"
) & done; wait; cat /tmp/days.*
