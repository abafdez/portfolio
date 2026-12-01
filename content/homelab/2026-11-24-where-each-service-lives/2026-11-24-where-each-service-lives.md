---
title: Deciding where each homelab service lives
draft: true
date: 2026-11-24
tags: [homelab, proxmox, architecture]
description: A router, a NAS and a mini PC can all run services. These five rules help me choose between them, and tell me when a faster option costs too much.
---

My homelab has three main machines: a firewall, a NAS and a mini PC. Each one could run almost any service I want. If I put every new service wherever there's space today, the result gets harder to understand each time.

So I wrote down some rules first. **A service's place should have a reason**, not just some free memory.

## The three machines

| Machine  | Its main job             | Its main limit                           |
| -------- | ------------------------ | ---------------------------------------- |
| Firewall | Keep the network running | Everything depends on it                 |
| NAS      | Store data safely        | 8 GB of memory                           |
| Mini PC  | Run applications         | 16 GB of memory and no redundant storage |

The NAS and the mini PC both run Proxmox, so either can host containers. The question is where each one makes the most sense.

## Five rules

### 1. Keep the firewall boring

The firewall only runs what needs its traffic, logs or rules. A crash in anything else shouldn't be able to take the internet down.

### 2. Put work close to its data

Some applications read a lot of files. A photo library, for example, creates thumbnails and analyses every picture. If its files are on another machine, all that data has to cross the network. If the two machines are on different networks, **it has to go through the firewall as well**.

My file server runs on the NAS for this reason. It works with the files all the time, so it belongs next to them.

### 3. Fit it into the memory you have

Sometimes rule 2 and the NAS's memory point in different directions. The NAS has 8 GB, and the upgrade I looked at cost about €200, so I decided to wait.

Proxmox needs some of that memory, and ZFS uses some for its read cache, called **ARC**. I limited the ARC to 2 GB. A bigger cache can help when the same data is read often, but it's less useful for playing a large video from start to finish.

That leaves room on the NAS for **light services that work with its data**. If an application needs a lot of memory, the mini PC may be a better place, even if its files have to cross the network. Some applications can be split: the heavy processing runs on one machine, and the part that handles the files on the other.

### 4. Don't let something be the only check on itself

If the only monitoring for the NAS runs on the NAS, a failure can stop the alert too. Something on **another machine** needs to notice. If the whole house might go offline, that has to be something outside it.

An outside service can work the other way round: the homelab checks in regularly, and the service raises the alarm when those check-ins **stop**. That's called a **dead man's switch**.

### 5. Keep backups off the machine they protect

A backup on the same disks can help with a bad update, but not if those disks fail. It needs to be on another machine. To cover a fire or theft, it needs to be in another place too.

A backup server on a NAS, for example, keeps another machine's backups separate from that machine. Anything that runs on the NAS itself needs a copy elsewhere too, because **the same server can meet this rule for one machine and not for another**.

## The fast cable I didn't use

The NAS and the mini PC each have a spare network port. I could connect them with a cable and keep their traffic off the firewall. It would be quick, and it seemed like an easy win.

But that traffic would also **skip the firewall's rules**. If one machine were compromised, the cable would be a direct path to the other. Each machine would need its own rules to protect that link.

I've put the idea on hold. I don't have a measurement showing that the normal route is too slow, and "it might be faster" isn't a good enough reason to go around the firewall. If I look at it again, I'll start by measuring.

## Choose how files are shared, too

Where a service runs also affects how it reaches its files:

- **SMB** suits people and their devices, because everyone signs in with their own account.
- **NFS** is common between Linux servers. In its usual mode (`sec=sys`), the NAS trusts the user number sent by the other machine. Limiting which addresses can connect helps, but **someone with root on an allowed machine can pretend to be another ordinary user**.

NFS can use Kerberos to check who people are, but that's another system to run. Without it, I'd only use NFS between machines I manage and trust. For a machine where someone else has root, I'd use SMB with a separate account that can only open what it needs.

## One home for each kind of data

Placement gets easier when every kind of data has **one main home**. For example, photos can live in a photo library and receipts in a document manager. A home inventory can link to both instead of keeping its own copies.

Copies that aren't backups cause problems. Sooner or later, two of them differ and you have to work out which one is right.

## Ask in this order

For each new service, I ask:

1. Does it really need to be on the firewall?
2. Which data does it use, and where is it?
3. Does it fit in that machine's memory?
4. If that machine fails, what notices?
5. Where are its backups?
6. If someone breaks into it, **what else can they reach?**

The answers sometimes pull in different directions. That's fine: the rules don't decide for me, but they show **what I'm giving up**.

## Links

- [Proxmox VE: Linux containers](https://pve.proxmox.com/wiki/Linux_Container)
- [Proxmox VE: limiting ZFS memory](https://pve.proxmox.com/wiki/ZFS_on_Linux#sysadmin_zfs_limit_memory_usage)
- [Linux manual: NFS exports](https://man7.org/linux/man-pages/man5/exports.5.html)
