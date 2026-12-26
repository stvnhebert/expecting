#!/usr/bin/env bash
# A small machine of its own. On a fresh Ubuntu 26.04, Ubuntu 24.04 or Debian 13:
#   curl -fsSL https://stillexpecting.com/server/install.sh | sudo bash
# It can be run again at any time: it puts things back in order and loses nothing. What it does is written step by step in server/README.md.
set -euo pipefail
main(){ # everything is read before anything is done, so that it can come through a pipe
REPO="${REPO:-stvnhebert/expecting}"; NAME="${NAME:-$(cat /etc/expecting/address 2>/dev/null || echo home.stillexpecting.com)}"; HOUSE="${HOUSE:-}"; READ_FROM="${READ_FROM:-https://github.com/$REPO}"; WRITE_TO="${WRITE_TO:-ssh://git@ssh.github.com:443/$REPO.git}"
WHERE=/srv/expecting; FOLDER=$WHERE/folder; PRIVATE=/var/lib/expecting; HERE=/etc/expecting
[ "$(id -u)" = 0 ] || { echo 'This needs sudo.'; exit 1; }
say(){ printf '\n== %s\n' "$*"; }
export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a

say '1. What it needs'
if [ "$(awk '/MemTotal/{print int($2/1024)}' /proc/meminfo)" -lt 3000 ] && ! swapon --show | grep -q . && [ ! -f /swapfile ]; then fallocate -l 1G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab || true; fi
apt-get update -q >/dev/null; apt-get install -yq --no-install-recommends git curl ca-certificates openssh-client python3 python3-numpy libopenblas0-pthread caddy ufw unattended-upgrades >/dev/null
if ! { command -v node >/dev/null && node -e 'process.exit(+process.versions.node.split(".")[0]>=22?0:1)'; }; then
  new=$(apt-cache policy nodejs | awk '/Candidate/{split($2,v,/[.:~]/);print v[1]+0}')
  if [ "${new:-0}" -ge 22 ]; then apt-get install -yq --no-install-recommends nodejs >/dev/null; else # this system only has an old one: the official one, checked with its sum
    arch=$(dpkg --print-architecture | sed 's/amd64/x64/'); base=https://nodejs.org/dist/latest-v24.x; file=$(curl -fsS $base/SHASUMS256.txt | awk -v a="linux-$arch.tar.xz" '$2 ~ a"$" {print $2}'); cd /tmp
    curl -fsSO "$base/$file"; curl -fsS $base/SHASUMS256.txt | grep " $file\$" | sha256sum --check --quiet; apt-get install -yq --no-install-recommends xz-utils >/dev/null; tar -xJf "$file" -C /usr/local --strip-components=1 --exclude='*.md' --exclude=LICENSE; rm -f "$file"; fi; fi
echo "node $(node --version), python $(python3 -c 'import sys,numpy;print(sys.version.split()[0]+", numpy "+numpy.__version__)'), caddy $(caddy version | cut -d' ' -f1)"

say '2. Where it lives'
id expecting >/dev/null 2>&1 || useradd --system --home-dir $PRIVATE --shell /usr/sbin/nologin expecting
install -d -m 755 -o expecting -g expecting $WHERE $WHERE/pulse; install -d -m 700 -o expecting -g expecting $PRIVATE $PRIVATE/.ssh; install -d -m 700 $HERE
me(){ runuser -u expecting -- env -u XDG_CONFIG_HOME HOME=$PRIVATE GIT_TERMINAL_PROMPT=0 "$@"; }
[ -f $PRIVATE/.ssh/id_ed25519 ] || me ssh-keygen -q -t ed25519 -N '' -C "expecting@$NAME" -f $PRIVATE/.ssh/id_ed25519
KEYS=$(curl -fsS --max-time 20 https://api.github.com/meta 2>/dev/null | python3 -c 'import json,sys;print("\n".join(json.load(sys.stdin)["ssh_keys"]))' 2>/dev/null || echo 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl') # the keys of GitHub, given by GitHub (or the one that it gave in December 2026, when it does not answer)
echo "$KEYS" | sed 's/^/github.com,[ssh.github.com]:443 /' > $PRIVATE/.ssh/known_hosts; chown expecting:expecting $PRIVATE/.ssh/known_hosts # it writes to its folder through door 443, that is open everywhere
if [ ! -d $FOLDER/.git ]; then me git clone --quiet "$READ_FROM" $FOLDER; fi
me git -C $FOLDER remote set-url origin "$READ_FROM"; me git -C $FOLDER remote set-url --push origin "$WRITE_TO"; me git -C $FOLDER config core.sshCommand "ssh -i $PRIVATE/.ssh/id_ed25519 -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=20"
echo "its folder: $(me git -C $FOLDER log -1 --format='%h, %s' | cut -c1-90)"

say '3. Its life'
[ -f $HERE/openrouter ] || install -m 600 /dev/null $HERE/openrouter
[ -f $HERE/env ] || install -m 600 /dev/null $HERE/env
if [ -n "$HOUSE" ]; then printf '%s\n' "$HOUSE" > $HERE/house; fi; printf '%s\n' "$NAME" > $HERE/address
cat > /etc/systemd/system/expecting.service <<UNIT
[Unit]
Description=Expecting, an artwork that lives by itself
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=0
[Service]
User=expecting
Group=expecting
WorkingDirectory=$FOLDER
Environment=HOME=$PRIVATE PRIVATE=$PRIVATE PULSE=$WHERE/pulse NEAR=https://$NAME/ GITHUB_REPOSITORY=$REPO PYTHONDONTWRITEBYTECODE=1
Environment="HOUSE=$(cat $HERE/house 2>/dev/null || true)"
EnvironmentFile=-$HERE/env
LoadCredential=openrouter:$HERE/openrouter
ExecStart=$(command -v node) life/stay.mjs
Restart=always
RestartSec=15
WatchdogSec=20min
NotifyAccess=all
TimeoutStopSec=90
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=yes
ReadWritePaths=$WHERE $PRIVATE
NoNewPrivileges=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
RestrictSUIDSGID=yes
LockPersonality=yes
PrivateDevices=yes
ProtectClock=yes
ProtectHostname=yes
ProtectKernelLogs=yes
ProtectProc=invisible
RestrictNamespaces=yes
RestrictRealtime=yes
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX AF_NETLINK
SystemCallArchitectures=native
CapabilityBoundingSet=
AmbientCapabilities=
MemoryMax=1300M
Nice=5
[Install]
WantedBy=multi-user.target
UNIT

say '4. Its window: the same page, and what it is at this very moment. Nobody who comes is written down'
names=$(cat $HERE/names 2>/dev/null || echo "$NAME")
cat > /etc/caddy/Caddyfile <<CADDY
${BIND:+{
	default_bind $BIND
\}
}(window) {
	root * $FOLDER
	@closed path /.git /.git/* /.github/*
	respond @closed 404
	handle_path /pulse/* {
		root * $WHERE/pulse
		file_server
	}
	header Access-Control-Allow-Origin *
	header X-Content-Type-Options nosniff
	header -Server
	header /self/* Cache-Control no-cache
	header /pulse/* Cache-Control no-store
	encode zstd gzip
	file_server
}
$(echo "$names" | tr ' ' '\n' | paste -sd, | sed 's/,/, /g') {
	import window
}
:80 {
	import window
}
CADDY
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1 || { caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile; exit 1; }
systemctl enable -q caddy; systemctl restart caddy

say '5. Closed doors, and updates by itself'
for p in 22/tcp 80/tcp 443/tcp 443/udp; do ufw allow $p >/dev/null; done; ufw --force enable >/dev/null
printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\nUnattended-Upgrade::Automatic-Reboot "true";\nUnattended-Upgrade::Automatic-Reboot-Time "03:40";\n' > /etc/apt/apt.conf.d/52expecting
install -d /etc/systemd/journald.conf.d; printf '[Journal]\nSystemMaxUse=200M\n' > /etc/systemd/journald.conf.d/expecting.conf; systemctl restart systemd-journald || true
for h in /root /home/*; do if [ -s "$h/.ssh/authorized_keys" ]; then install -d /etc/ssh/sshd_config.d; echo 'PasswordAuthentication no' > /etc/ssh/sshd_config.d/10-expecting.conf; systemctl reload ssh 2>/dev/null || true; break; fi; done # only the one who has the key can come in
install -m 755 $FOLDER/server/expecting /usr/local/bin/expecting

say '6. It begins'
apt-get clean; systemctl daemon-reload; systemctl enable -q expecting; systemctl restart expecting; sleep 6
expecting status || true
}
main </dev/null
