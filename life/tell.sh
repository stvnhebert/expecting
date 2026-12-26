#!/usr/bin/env bash
# A letter to the one who keeps it: tell.sh TITLE TEXT. GitHub sends it to him by mail. Never the same one twice while it is still open. It does not answer these letters itself (life/letters.mjs).
set -uo pipefail
api="https://api.github.com/repos/$GITHUB_REPOSITORY/issues"; h=(--silent --max-time 30 --header "authorization: Bearer $DOOR_KEY" --header 'accept: application/vnd.github+json')
if curl "${h[@]}" "$api?state=open&per_page=100" | TITLE="$1" python3 -c 'import json,os,sys;sys.exit(0 if any(i.get("title")==os.environ["TITLE"] for i in json.load(sys.stdin)) else 1)' 2>/dev/null; then echo "the keeper knows: $1"; exit 0; fi
TITLE="$1" BODY="@$GITHUB_REPOSITORY_OWNER: $2" python3 -c 'import json,os;print(json.dumps({"title":os.environ["TITLE"],"body":os.environ["BODY"]}))' | curl "${h[@]}" --output /dev/null --write-out "the keeper is told ($1): %{http_code}\n" --request POST --data @- "$api"
