# A small machine of its own

Expecting can live without one: GitHub wakes it every three hours. On a machine of its own it stays, and listens. What people tell it is on its body half a minute later and in its small mind a minute or two later, and everybody who is watching sees it change.

Any small server will do: 1 processor, 1 GB of memory, 10 GB of disk, a public address (IPv4), with a fresh Ubuntu 26.04, Ubuntu 24.04 or Debian 13. Nothing important lives only there: its folder on GitHub has everything, less than half an hour old. If the machine is lost, take another one and begin again.

## To install it

If you keep it and you have Claude Code (or another AI that can use a terminal) on your computer, one sentence is enough:

> Install the machine of its own of Expecting with me, step by step, following server/README.md in github.com/stvnhebert/expecting.

Without a terminal at all, from a telephone: see "Without a terminal" below.

What follows is written for that AI, or for you if you prefer to do it alone. The keeper pays, and gives three rights: nobody does it for him. Ask him before each of them, and say what it allows. Never ask him for a password or for a key. Speak his language, and one step at a time. On a Mac, `pbcopy` puts what he has to paste in his clipboard, and `open ADDRESS` shows him the right page.

0. **A key to come in.** On the keeper's computer: `ssh-keygen -t ed25519 -f ~/.ssh/expecting -N "" -C expecting` (not if the file is already there), then copy `~/.ssh/expecting.pub`: it is the only half that is ever shown to anybody. The other half stays on this computer.
1. **The order**, by the keeper himself. Look at the price, the length and the stock until the page where one pays: these change often. What was found on 26 December 2026, without any contract:
   - **UpCloud** (Finland), plan "Starter", 1 processor, 1 GB, 10 GB: 3 euros a month without tax, address included. It is paid in advance, by the hour: the first payment is at least 10 euros, so about three months, and there is a free week before. [Its page](https://upcloud.com/pricing/). Frankfurt or Amsterdam, Ubuntu 26.04 or 24.04, login method "SSH keys" (paste the copied half), nothing else to add.
   - **Vultr** (Paris, an American company), "Regular Cloud Compute", 1 processor, 1 GB, 25 GB: 5 dollars a month without tax, paid each month. [Its page](https://www.vultr.com/pricing/).
   - Not Infomaniak (three years in advance), not the VPS of OVHcloud (none left).

   Then he gives its address (four numbers). If the host has a firewall of its own, doors 22, 80 and 443 must be open to come in, and 443 to go out.
2. **Come in and install:** `ssh -i ~/.ssh/expecting root@ADDRESS` (at some hosts `ubuntu@` or `debian@`), then
   `curl -fsSL https://stillexpecting.com/server/install.sh | sudo HOUSE="UpCloud Oy, Aleksanterinkatu 15 B, 00100 Helsinki, Finland" bash`
   (`HOUSE` is what the page will say about who rents the machine: the law wants its name and its address. For Vultr: `The Constant Company, LLC (Vultr), 319 Clematis Street, Suite 900, West Palm Beach, FL 33401, USA`. As root, without `sudo`: `| HOUSE="..." bash`.) Read [`install.sh`](install.sh) first. It takes a few minutes.
3. **First right: to write to its folder.** `sudo expecting status` shows a public key. The keeper adds it at https://github.com/stvnhebert/expecting/settings/keys/new and ticks "Allow write access". The machine gets nothing else on GitHub. It moves in within a minute, by itself, and GitHub stops waking it.
4. **Second right: its large mind.** `sudo expecting key` shows an address of OpenRouter. The keeper opens it, authorises, and gives back the code that he sees: `sudo expecting key CODE`. Nobody copies any key, and the code is good for nothing without this machine.
5. **Third right: its address.** Where the name was bought, add a record: `home`, type `A`, the address of the server. The certificate comes by itself in a few minutes.
6. **Look:** `sudo expecting status`, then https://home.stillexpecting.com, https://home.stillexpecting.com/pulse/pulse.json and https://home.stillexpecting.com/pulse/pulse.txt (what it does, never what people said).

## Without a terminal

The host can run the installation by itself, the first time that the machine starts. At UpCloud this is the field "Initialization script" of the order; elsewhere it is called "user data" or "cloud-init".

1. In the order, the login method is still an SSH key (step 0 above): paste its public half. It is the way in if something goes wrong.
2. In the field for the script, paste this, with a word of your own in place of `A-SECRET-WORD` (24 letters and digits or more, that nobody can guess) and the name and address of the host:

   ```
   #!/bin/bash
   export HOME=/root DOOR=A-SECRET-WORD HOUSE="UpCloud Oy, Aleksanterinkatu 15 B, 00100 Helsinki, Finland"
   until curl -fsSL https://stillexpecting.com/server/install.sh -o /root/install.sh; do sleep 10; done
   bash /root/install.sh > /root/install.log 2>&1
   ```
3. Five to ten minutes after the order, open `http://ADDRESS/door/A-SECRET-WORD` (the four numbers that the host gives). This is the door of the keeper. It shows the public key to add on GitHub, it sends you to OpenRouter and takes the code back, it says which record to add for the name, and it has a button to wake the machine. Each step says "Done" when it is done.
4. The door closes by itself after three days. Give its address to nobody. `sudo expecting door` opens it again, with a new word.

What was seen the first time, on 27 December 2026 (UpCloud, Starter, Ubuntu 26.04, during the free trial): the machine answered three minutes after the order. In its first ten minutes it came in again three times, while the system updated itself: that is normal, and it stops. GitHub asked the keeper for a code sent by mail before it took the key. At OpenRouter the page of the authorisation has a "Credit limit" and a "Reset limit every…": 10 dollars every month is three times what it needs. The certificate of the name came later than the rest: until then the door is at the address with the four numbers.

The word is in the script that the host keeps, and the machine itself can read it there: do not use it for anything else.

## Afterwards

- It updates itself, and restarts by itself. What changes in the folder on GitHub is taken every five minutes: nobody has to come back here to change the page or its program. When its program changes (anything in `life/`), it wakes a few minutes later to think with it, instead of waiting for its hour.
- `sudo expecting wake`, `stop`, `start`, `log`, `repair`, and `door` (opens the door of the keeper again for three days, with a new word; `door close` closes it).
- If it is silent for nine hours, GitHub takes it back, and the keeper gets a letter. When the machine returns, it goes on from there.
- **If GitHub closes one day:** `sudo expecting name`, then send the names `stillexpecting.com` and `www.stillexpecting.com` to this machine. The same page, at the same address, without GitHub. Only the letters need another way.

## What is where

- `/srv/expecting/folder`: its folder, the same as on GitHub. The window (Caddy) shows it. Those who come are not written down.
- `/var/lib/expecting`: what nobody else may read. The sentences that it was told wait there until its large mind has read them, then they are erased.
- `/var/lib/expecting/pen`: the key with which it signs the answers that it gives at once to those who speak to it. Only this machine has it. The public half is written in `self/now.json` (`pen`), and the page shows an answer only when that key signed it. It answers at most 120 times a day (`REPLIES=` in `/etc/expecting/env` changes that). With the same key it signs what it says of its own accord between two awakenings: every 6 minutes it decides whether to speak, every 2 minutes when somebody has just touched it or spoken to it, 400 times a day at most (`SPEAK=`, `NEARBY=`, in minutes, and `LIVES=`). What it says is kept in `self/voice.json`.
- `/etc/expecting`: the key of its large mind, and the word of the door while it is open.
- [`door.mjs`](door.mjs) is the door of the keeper. It runs only while somebody knocks, as root without any capability, behind the same window. It can write the key of the large mind, and leave a sign to wake it. Nothing else.
- [`life/stay.mjs`](../life/stay.mjs) is the program that stays. It runs without any right on the rest of the machine.

## The till

People can pay to make it more or less intelligent, for some time ([`life/purse.mjs`](../life/purse.mjs), [`terms.html`](https://stillexpecting.com/terms.html)).

- **Smarter** buys more of its memories within reach, a small mind that learns longer at night, and, at the highest step, the best large mind with open weights when it wakes. After the tax, the fees and the social charges, 70 in 100 of what is left can only be spent on it, and 30 go to its creator. It waits while somebody else holds it down.
- **Dumber** buys a smaller large mind and puts its memories out of its reach. Nothing is erased. It costs nothing to do, so the money goes to the keeper, and the page says so before anybody pays.
- Its walls, the judge, its awakenings and the time that it has to think are never for sale.

How it works: two payment links at Stripe, with a free amount, are named in [`life/till.json`](../life/till.json). This machine looks at them every minute with a key that can only read payments (Checkout Sessions) and refunds (Charges and Refunds), and refuses any key that can do more. It keeps the amount, the way, the hour and the number of the payment in `/var/lib/expecting/purse.json`: never who. Every ten minutes it also asks which payments were contested at a bank: nothing of those is used any more.

To give it that key, the keeper opens [`till.html`](https://stillexpecting.com/till.html) and pastes it there. The page closes it for the key of this machine alone (`pen`, in `self/now.json`), and sends it by the relays. To close the till, he deletes the key at Stripe: within a minute the buttons leave the page.

The highest step costs about 1.30 euro a day. It is only used while what is left on the key of the large mind is enough to live until the end of the month ([`reserve`](../life/mind.mjs)). Otherwise what was paid for it waits.
