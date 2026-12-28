#!/usr/bin/env bash
# A small machine of its own. On a fresh Ubuntu 26.04, Ubuntu 24.04 or Debian 13:
#   curl -fsSL https://stillexpecting.com/server/install.sh | sudo bash
# It can be run again at any time: it puts things back in order and loses nothing. What it does is written step by step in server/README.md.
# Without a terminal: the host runs it the first time that the machine starts (server/README.md, "Without a terminal"), with DOOR=a-secret-word. The keeper then comes by http://ADDRESS/door/a-secret-word
set -euo pipefail
main(){ # everything is read before anything is done, so that it can come through a pipe
REPO="${REPO:-stvnhebert/expecting}"; NAME="${NAME:-$(cat /etc/expecting/address 2>/dev/null || echo home.stillexpecting.com)}"; HOUSE="${HOUSE:-}"; READ_FROM="${READ_FROM:-https://github.com/$REPO}"; WRITE_TO="${WRITE_TO:-ssh://git@ssh.github.com:443/$REPO.git}"
WHERE=/srv/expecting; FOLDER=$WHERE/folder; PRIVATE=/var/lib/expecting; HERE=/etc/expecting
[ "$(id -u)" = 0 ] || { echo 'This needs sudo.'; exit 1; }
say(){ printf '\n== %s\n' "$*"; }
export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a HOME="${HOME:-/root}"
apt(){ apt-get -o DPkg::Lock::Timeout=900 "$@"; } # a machine that has just started is often updating itself: wait for it instead of failing

say '1. What it needs'
if [ "$(awk '/MemTotal/{print int($2/1024)}' /proc/meminfo)" -lt 3000 ] && ! swapon --show | grep -q . && [ ! -f /swapfile ]; then fallocate -l 1G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab || true; fi
for k in 1 2 3 4 5 6 7 8 9 10 11 12; do if apt update -q >/dev/null 2>&1; then break; fi; sleep 10; done; apt install -yq --no-install-recommends git curl ca-certificates openssh-client python3 python3-numpy libopenblas0-pthread caddy ufw unattended-upgrades >/dev/null
if ! { command -v node >/dev/null && node -e 'process.exit(+process.versions.node.split(".")[0]>=22?0:1)'; }; then
  new=$(apt-cache policy nodejs | awk '/Candidate/{split($2,v,/[.:~]/);print v[1]+0}')
  if [ "${new:-0}" -ge 22 ]; then apt install -yq --no-install-recommends nodejs >/dev/null; else # this system only has an old one: the official one, checked with its sum
    arch=$(dpkg --print-architecture | sed 's/amd64/x64/'); base=https://nodejs.org/dist/latest-v24.x; file=$(curl -fsS $base/SHASUMS256.txt | awk -v a="linux-$arch.tar.xz" '$2 ~ a"$" {print $2}'); cd /tmp
    curl -fsSO "$base/$file"; curl -fsS $base/SHASUMS256.txt | grep " $file\$" | sha256sum --check --quiet; apt install -yq --no-install-recommends xz-utils >/dev/null; tar -xJf "$file" -C /usr/local --strip-components=1 --exclude='*.md' --exclude=LICENSE; rm -f "$file"; fi; fi
echo "node $(node --version), python $(python3 -c 'import sys,numpy;print(sys.version.split()[0]+", numpy "+numpy.__version__)'), caddy $(caddy version | cut -d' ' -f1)"

say '2. Where it lives'
id expecting >/dev/null 2>&1 || useradd --system --home-dir $PRIVATE --shell /usr/sbin/nologin expecting
install -d -m 755 -o expecting -g expecting $WHERE $WHERE/pulse; install -d -m 770 -o expecting -g expecting $PRIVATE; install -d -m 700 -o expecting -g expecting $PRIVATE/.ssh; install -d -m 700 $HERE # the group may leave a sign in its private place (the door of the keeper, to wake it); what is in it stays closed
me(){ runuser -u expecting -- env -u XDG_CONFIG_HOME HOME=$PRIVATE GIT_TERMINAL_PROMPT=0 "$@"; }
[ -f $PRIVATE/.ssh/id_ed25519 ] || me ssh-keygen -q -t ed25519 -N '' -C "expecting@$NAME" -f $PRIVATE/.ssh/id_ed25519
KEYS=$(curl -fsS --max-time 20 https://api.github.com/meta 2>/dev/null | python3 -c 'import json,sys;print("\n".join(json.load(sys.stdin)["ssh_keys"]))' 2>/dev/null || echo 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl') # the keys of GitHub, given by GitHub (or the one that it gave in December 2026, when it does not answer)
echo "$KEYS" | sed 's/^/github.com,[ssh.github.com]:443 /' > $PRIVATE/.ssh/known_hosts; chown expecting:expecting $PRIVATE/.ssh/known_hosts # it writes to its folder through door 443, that is open everywhere
if [ ! -d $FOLDER/.git ]; then me git clone --quiet "$READ_FROM" $FOLDER; fi
me git -C $FOLDER remote set-url origin "$READ_FROM"; me git -C $FOLDER remote set-url --push origin "$WRITE_TO"; me git -C $FOLDER config core.sshCommand "ssh -i $PRIVATE/.ssh/id_ed25519 -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=20"
echo "its folder: $(me git -C $FOLDER log -1 --format='%h, %s' | cut -c1-90)"

say '3. Its life'
[ -f $HERE/openrouter ] || install -m 600 /dev/null $HERE/openrouter
[ -f $HERE/till ] || install -m 600 /dev/null $HERE/till # the word of the till (life/purse.mjs). While it is empty, nobody can pay
[ -f $HERE/env ] || install -m 600 /dev/null $HERE/env
install -m 644 $PRIVATE/.ssh/id_ed25519.pub $HERE/key.pub # the half of its key that anybody may see
if [[ "${DOOR:-}" =~ ^[A-Za-z0-9_-]{16,}$ ]]; then install -m 600 /dev/null $HERE/door; printf '%s' "$DOOR" > $HERE/door; elif [ -n "${DOOR:-}" ]; then echo 'The word of the door needs 16 letters or digits at least: the door stays closed.'; fi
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
LoadCredential=till:$HERE/till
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
# the door of the keeper (server/door.mjs): a copy that only root can change, started only when somebody knocks, without any capability
install -d /usr/local/lib/expecting; install -m 644 $FOLDER/server/door.mjs /usr/local/lib/expecting/door.mjs
cat > /etc/systemd/system/expecting-door.socket <<UNIT
[Unit]
Description=The door of the keeper of Expecting: nothing runs until somebody knocks
[Socket]
ListenStream=/run/expecting-door.sock
SocketUser=caddy
SocketGroup=caddy
SocketMode=0600
[Install]
WantedBy=sockets.target
UNIT
cat > /etc/systemd/system/expecting-door.service <<UNIT
[Unit]
Description=The door of the keeper of Expecting
[Service]
User=root
Group=expecting
Environment=HERE=$HERE PRIVATE=$PRIVATE PULSE=$WHERE/pulse GITHUB_REPOSITORY=$REPO
ExecStart=$(command -v node) /usr/local/lib/expecting/door.mjs
ProtectSystem=strict
ReadWritePaths=$HERE $PRIVATE
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
NoNewPrivileges=yes
CapabilityBoundingSet=
AmbientCapabilities=
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectKernelLogs=yes
ProtectControlGroups=yes
ProtectClock=yes
ProtectHostname=yes
ProtectProc=invisible
RestrictSUIDSGID=yes
RestrictNamespaces=yes
RestrictRealtime=yes
LockPersonality=yes
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX AF_NETLINK
SystemCallArchitectures=native
InaccessiblePaths=-/etc/shadow -/etc/gshadow -/etc/ssh
MemoryMax=200M
UNIT
cat > /etc/systemd/system/expecting-key.path <<UNIT
[Unit]
Description=When the key of its large mind changes, Expecting comes in again with it
[Path]
PathChanged=$HERE/openrouter
[Install]
WantedBy=multi-user.target
UNIT
cat > /etc/systemd/system/expecting-key.service <<UNIT
[Unit]
Description=Expecting comes in again with the new key of its large mind
[Service]
Type=oneshot
ExecStart=$(command -v systemctl) try-restart expecting.service
UNIT
systemctl daemon-reload; systemctl enable -q --now expecting-door.socket expecting-key.path; systemctl stop expecting-door.service 2>/dev/null || true # the next knock starts the new copy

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
	handle /till {
		request_body {
			max_size 200KB
		}
		reverse_proxy 127.0.0.1:8787
	}
	handle /door/* {
		reverse_proxy unix//run/expecting-door.sock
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
if [ -s $HERE/door ]; then echo; echo "The door of the keeper is open for three days: http://$(curl -fsS4 --max-time 10 https://api.ipify.org 2>/dev/null || hostname -I | cut -d' ' -f1)/door/THE-WORD"; fi
}
main </dev/null
