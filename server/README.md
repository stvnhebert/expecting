# A small machine of its own

Expecting can live without one: GitHub wakes it every three hours. On a machine of its own it stays, and listens. What people tell it is on its body half a minute later and in its small mind a minute or two later, and everybody who is watching sees it change.

Any small server will do: 1 processor, 1 or 2 GB of memory, 10 GB of disk, a public address, with a fresh Ubuntu 26.04, Ubuntu 24.04 or Debian 13. Nothing important lives only there: its folder on GitHub has everything, less than half an hour old. If the machine is lost, take another one and begin again.

## To install it

If you keep it and you have Claude Code (or another AI that can use a terminal) on your computer, one sentence is enough:

> Install the machine of its own of Expecting with me, step by step, following server/README.md in github.com/stvnhebert/expecting.

What follows is written for that AI, or for you if you prefer to do it alone. The keeper pays, and gives three rights: nobody does it for him. Ask him before each of them, and say what it allows. Never ask him for a password or for a key. Speak his language, and one step at a time. On a Mac, `pbcopy` puts what he has to paste in his clipboard, and `open ADDRESS` shows him the right page.

0. **A key to come in.** On the keeper's computer: `ssh-keygen -t ed25519 -f ~/.ssh/expecting -N "" -C expecting` (not if the file is already there), then copy `~/.ssh/expecting.pub`: it is the only half that is ever shown to anybody. The other half stays on this computer.
1. **The order**, by the keeper himself. In December 2026 the smallest server of Infomaniak, in Geneva, was enough and cost 3 euros a month without tax: [order page](https://shop.infomaniak.com/order/vps_only?flow=vps_lite&lang=fr&vps_type=lite), any name, Linux, 1 processor and 2 GB, Ubuntu 26.04, "Import a key" (paste the copied half). Then he gives its address (four numbers). In the panel of the host, in its firewall, doors 80 and 443 must be open.
2. **Come in and install:** `ssh -i ~/.ssh/expecting ubuntu@ADDRESS` (`debian@` on Debian), then
   `curl -fsSL https://stillexpecting.com/server/install.sh | sudo HOUSE="Infomaniak Network SA, rue Eugène Marziano 25, 1227 Les Acacias, Geneva, Switzerland" bash`
   (`HOUSE` is what the page will say about who rents the machine: the law wants it.) Read [`install.sh`](install.sh) first. It takes two or three minutes.
3. **First right: to write to its folder.** `sudo expecting status` shows a public key. The keeper adds it at https://github.com/stvnhebert/expecting/settings/keys/new and ticks "Allow write access". The machine gets nothing else on GitHub. It moves in within a minute, by itself, and GitHub stops waking it.
4. **Second right: its large mind.** `sudo expecting key` shows an address of OpenRouter. The keeper opens it, authorises, and gives back the code that he sees: `sudo expecting key CODE`. Nobody copies any key, and the code is good for nothing without this machine.
5. **Third right: its address.** Where the name was bought, add a record: `home`, type `A`, the address of the server. The certificate comes by itself in a few minutes.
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
