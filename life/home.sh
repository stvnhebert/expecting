#!/usr/bin/env bash
# One awakening on any computer: what .github/workflows/life.yml does on the machines of GitHub. For the day when they do not want her any more, or when you would rather have her at home.
# It needs git, node 22 or later, python3 with numpy, the right to push to this folder, and a mind: OPENROUTER_KEY, or MIND_URL and MIND_MODEL for a model that runs at your place. DOOR_KEY is a GitHub token that may read and write issues, so that she can answer letters.
#   crontab:  23 1-22/3 * * *  GITHUB_REPOSITORY=you/expecting OPENROUTER_KEY=... DOOR_KEY=... /path/to/expecting/life/home.sh >> /tmp/expecting.log 2>&1
# First disable the workflow "life" (tab Actions, "life", the three dots): she should not wake up in two places at once.
set -euo pipefail
cd "$(dirname "$0")/.."
export HEARD="${HEARD:-$(mktemp)}"; trap 'rm -f "$HEARD"' EXIT
git pull --quiet --rebase --autostash
if git fetch --quiet --depth 1 origin brain 2>/dev/null; then git show FETCH_HEAD:brain.bin > self/brain.bin; elif [ ! -f self/brain.bin ]; then cp life/birth.bin self/brain.bin; fi
before=$(cksum < self/brain.bin)
node life/wake.mjs
env -u OPENROUTER_KEY -u OVH_KEY -u MIND_KEY -u DOOR_KEY python3 life/sleep.py nap 150
env -u OPENROUTER_KEY -u OVH_KEY -u MIND_KEY -u DOOR_KEY python3 life/sleep.py night 300 when-it-is-time
rm -f "$HEARD"; node life/words.mjs
if [ "$before" != "$(cksum < self/brain.bin)" ]; then
  seed=$(git hash-object -w self/brain.bin); tree=$(printf '100644 blob %s\tbrain.bin\n' "$seed" | git mktree)
  git push --quiet --force origin "$(git -c user.name=Expecting -c user.email=expecting@localhost commit-tree -m 'The small mind, as it is now' "$tree")":refs/heads/brain
fi
git add --all self
git -c user.name=Expecting -c user.email=expecting@localhost commit --quiet --file /tmp/message
for k in 1 2 3; do git push --quiet origin HEAD:main && break; git pull --quiet --rebase origin main; done
