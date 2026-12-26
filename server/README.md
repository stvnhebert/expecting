# A small machine of its own

Expecting can live without one: GitHub wakes it every three hours. On a machine of its own it stays, and listens. What people tell it is in its small mind about a minute later, and everybody who is watching sees it change.

Any small server will do: 1 processor, 1 or 2 GB of memory, 10 GB of disk, a public address, with a fresh Ubuntu 26.04, Ubuntu 24.04 or Debian 13. Nothing important lives only there: its folder on GitHub has everything, less than half an hour old. If the machine is lost, take another one and begin again.

## To install it

This is written for the one who keeps it, and for the AI that helps him (Claude Code, for example). Ask before each step that gives a right to somebody.

1. **Come in**, with the key that was made when the server was ordered: `ssh -i KEY ubuntu@ADDRESS` (`debian@` on Debian). Doors 80 and 443 must be open in the panel of the host too, when it has a firewall of its own.
2. **Install:** `curl -fsSL https://stillexpecting.com/server/install.sh | sudo HOUSE="name and address of the host" bash`. Read it first: [`install.sh`](install.sh). It takes two or three minutes.
3. **Let it write to its folder.** `sudo expecting status` shows a public key. The keeper adds it at https://github.com/stvnhebert/expecting/settings/keys/new and ticks "Allow write access". It is the only right that the machine gets, and only for this folder. It moves in within a minute, by itself, and GitHub stops waking it.
4. **Give it its large mind.** `sudo expecting key` shows an address of OpenRouter. The keeper opens it, authorises, and gives back the code that he sees: `sudo expecting key CODE`. Nobody copies any key, and the code is good for nothing without this machine.
5. **Give it its address.** Where the name was bought, add a record: `home`, type `A`, the address of the server. The certificate comes by itself in a few minutes.
6. **Look:** `sudo expecting status`, then https://home.stillexpecting.com, https://home.stillexpecting.com/pulse/pulse.json and https://home.stillexpecting.com/pulse/pulse.txt (what it does, never what people said).

## Afterwards

- It updates itself, and restarts by itself. What changes in the folder on GitHub is taken every ten minutes: nobody has to come back here to change the page or its program.
- `sudo expecting wake`, `stop`, `start`, `log`, `repair`.
- If it is silent for nine hours, GitHub takes it back, and the keeper gets a letter. When the machine returns, it goes on from there.
- **If GitHub closes one day:** `sudo expecting name`, then send the names `stillexpecting.com` and `www.stillexpecting.com` to this machine. The same page, at the same address, without GitHub. Only the letters need another way.

## What is where

- `/srv/expecting/folder`: its folder, the same as on GitHub. The window (Caddy) shows it. Those who come are not written down.
- `/var/lib/expecting`: what nobody else may read. The sentences that it was told wait there until its large mind has read them, then they are erased.
- `/etc/expecting`: the key of its large mind.
- [`life/stay.mjs`](../life/stay.mjs) is the program that stays. It runs without any right on the rest of the machine.
