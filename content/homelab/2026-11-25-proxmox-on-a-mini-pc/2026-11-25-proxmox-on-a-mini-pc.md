---
title: 'Proxmox on a mini PC: why not ZFS this time'
draft: true
date: 2026-11-25
tags: [homelab, proxmox, storage, networking]
description: My NAS uses ZFS, and it stores my mini PC's backups. The mini PC didn't need to pay for the same guarantees again, so it uses ext4 and LVM. I'd also put Proxmox on the slower network port.
---

My NAS runs Proxmox with ZFS. When I installed Proxmox on a mini PC, I could have used the same setup again. Instead, I chose **ext4 and LVM-thin**.

That wasn't because ZFS is too heavy. **I didn't want to pay for its guarantees twice**, when another part of my setup already gave this machine the recovery it needs.

## A different job

The NAS looks after files, so checking and protecting data is its main job. The mini PC has one internal SSD and 16 GB of memory, and its job is to run lots of small services.

|                                              | ZFS on one disk               | ext4 and LVM-thin                              |
| -------------------------------------------- | ----------------------------- | ---------------------------------------------- |
| Detects damaged data                         | Yes                           | Not for file contents                          |
| Repairs it from another disk                 | No, there's only one          | No                                             |
| Snapshots of containers and virtual machines | Yes                           | Yes                                            |
| Proxmox's built-in storage replication       | Yes, if both machines use ZFS | No                                             |
| Extra memory for its cache                   | Yes, for the ARC              | No ARC; Linux still uses spare memory as cache |

In a standard Proxmox install with LVM, the system uses ext4. Disks for containers and virtual machines go in **LVM-thin**, which uses space as data is written rather than setting it all aside at the start.

## Not paying twice

ZFS checks data with checksums, never overwrites it in place (**copy-on-write**), and has its own read cache, the **ARC**. All of that takes some work and memory. It's worth it when you need what you get in return: ways to detect damaged data and go back to an earlier version.

On this machine, I looked at what the rest of my setup already does:

| What I need                                                         | What already provides it                                                    |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Protection for the files that matter                                | They're on the NAS, in a ZFS pool with redundancy                           |
| A way to restore a container or virtual machine to an earlier point | Proxmox Backup Server (PBS), which stores its backups on the NAS's ZFS pool |
| A quick way to undo a change                                        | LVM-thin snapshots on the mini PC                                           |

The mini PC runs services, but it isn't the main home for important files. If its SSD fails, the plan is to **reinstall Proxmox and restore the guests from PBS**. Local ZFS snapshots wouldn't help with that, because they'd be lost with the SSD.

Local snapshots and backups still do different jobs. A snapshot is a quick way back just before an update, while PBS can only go back to the times when backups ran. Anything that changed since the last backup could be lost. LVM-thin covers the quick option, so I didn't need ZFS for that either.

## What about memory?

It's easy to turn this into "ZFS uses too much memory", but its use isn't fixed. Since version 8.1, **Proxmox's installer limits the ARC to 10% of memory, up to 16 GiB**. On this mini PC, that's about 1.6 GB. You can change the limit, and the ARC can shrink when other programs need memory, though not always straight away.

So ZFS could run on this machine. The question is **whether its extra features are worth their cost here**. For me, they weren't.

## What I gave up

PBS doesn't replace everything ZFS does:

- **Checks on the local disk.** ext4 and LVM-thin don't checksum the contents of files. If the SSD silently damages some data, **PBS can back up the damaged version**. PBS and the NAS's ZFS protect the data they receive, but they can't tell that it was already wrong. Older backups may still have a good copy, as long as I notice before they're removed.
- **Proxmox's built-in storage replication**, which needs ZFS on both machines.

Even with ZFS, a single disk normally has no second copy to repair from. ZFS could **warn me** about the damage, but I'd usually still need a backup to fix it.

I can accept that for services I can restore. If this machine were the main home for important data, or I needed replication, I'd choose differently. The whole plan also depends on **recent backups that I've tested restoring**.

## The fast port I wasn't using

The mini PC has two wired network ports: one 2.5 Gbps and one 1 Gbps. I wanted Proxmox on the faster one. After installing it, I found its network bridge, `vmbr0`, on the **slower one**.

Everything worked, so nothing looked wrong. The names didn't help either: `nic0` and `nic1` don't say which port is faster. First, check which port the bridge uses:

```sh
grep -A8 'iface vmbr0' /etc/network/interfaces
```

Look for the line that starts with `bridge-ports`. Then find out which driver each port uses:

```sh
ethtool -i nic0
ethtool -i nic1
```

In my case, the fast Intel port used `igc`, and the slower Realtek one used `r8169`. That told me which was which on this machine, but **a driver doesn't prove a port's speed**. `r8169` also works with some 2.5 Gbps Realtek ports. To be sure, ask the port itself:

```sh
ethtool nic0
```

- **Supported link modes** lists the speeds the port can use. Look for `2500baseT/Full`.
- **Speed** shows the speed it's using now. It also depends on the cable and what's at the other end.

Your ports may have different names. `ip -br link` lists them.

## Moving the bridge

I changed `bridge-ports` to the fast port. I didn't rename the ports, because Proxmox's containers connect to the **bridge**. Once the bridge uses the right port, they don't need any changes.

> [!warning]
> This can disconnect you from Proxmox. Before applying it, make sure you can use a keyboard and screen on the machine, keep a copy of the old settings, and be ready to move the network cable to the other port.

Afterwards, I checked that I could still reach Proxmox. Run `ethtool` on the new port too, to check its speed.

## Look at the whole setup

The best filesystem for one machine depends on what the others already do. My NAS and PBS cover the recovery this one needs, so I didn't pay for ZFS's guarantees twice. The network port taught me something else: **"it works" doesn't mean "it works the way I planned"**.

## Links

- [Proxmox VE: ZFS on Linux](https://pve.proxmox.com/wiki/ZFS_on_Linux), including its memory limit
- [Proxmox Backup Server: introduction](https://pbs.proxmox.com/docs/introduction.html)
- [Proxmox VE: LVM-thin storage](https://pve.proxmox.com/wiki/Storage:_LVM_Thin)
- [Proxmox VE: storage replication](https://pve.proxmox.com/wiki/Storage_Replication)
- [Proxmox VE: network configuration](https://pve.proxmox.com/wiki/Network_Configuration)
- [Linux manual: `ethtool`](https://man7.org/linux/man-pages/man8/ethtool.8.html)
