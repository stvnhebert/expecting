#!/usr/bin/env bash
# Once a day, after the night, a public archive that is made to last (Software Heritage, at Inria in France) is asked to keep a copy of this folder and of the small mind, with all their history. What is there stays there, whatever happens to this place.
#   life/archive.sh        only in the small hours        life/archive.sh now
hour=$((10#$(date -u +%H))); if [ "${1:-}" != now ] && { [ "$hour" -lt 4 ] || [ "$hour" -gt 6 ]; }; then exit 0; fi
where="https://github.com/${GITHUB_REPOSITORY:-stvnhebert/expecting}"
curl --silent --max-time 60 --request POST "https://archive.softwareheritage.org/api/1/origin/save/git/url/$where/" | python3 -c 'import json,sys
try: j=json.load(sys.stdin); print("a copy is asked for:", j.get("save_request_status") or j.get("reason") or j)
except Exception as e: print("the archive did not answer:", e)'
