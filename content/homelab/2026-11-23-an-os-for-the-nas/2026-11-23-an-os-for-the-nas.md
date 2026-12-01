---
title: An OS for the NAS, and a copy of the old one
draft: true
date: 2026-11-23
tags: [homelab, nas, proxmox, backup]
description: I replaced the system on a UGREEN NAS with Proxmox. Before that, I copied its whole 128 GB disk over SSH, into a file of less than 3 GB that I can restore.
---

My NAS is a four-bay UGREEN DXP4800 Plus. It comes with UGREEN's own system, UGOS. I wanted a different one, but I also wanted a way back.

So there were two jobs: choose a system, and **make an exact copy of the old one before wiping it**.

## Four options

| System             | What I liked                                                 | What I'd give up                                                                  |
| ------------------ | ------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| **UGOS**           | Polished and already installed                               | Its storage layout is tied to its own system, and its apps overlap with my server |
| **TrueNAS**        | The easiest way to get ZFS with snapshots, checks and alerts | The base system is meant to be left alone                                         |
| **OpenMediaVault** | Light, and based on Debian                                   | ZFS is an add-on rather than the centre of the system                             |
| **Proxmox VE**     | Built-in ZFS, with containers and virtual machines           | No NAS page for shares and users: I set those up myself                           |

I chose **Proxmox VE**. I planned to use it on my server too, so I'd only have one platform to learn. And if this NAS ever breaks, another system with a compatible version of OpenZFS can read my ZFS disks.

The price is more work. If you just want shared folders and a friendly control panel, TrueNAS is an easier choice.

I also checked the warranty. The [Debian wiki](https://wiki.debian.org/InstallingDebianOn/Ugreen) quotes UGREEN's policy: installing another system doesn't change the hardware warranty, but there may be compatibility problems. Check the current policy for your model and country.

## Turn off the watchdog first

UGREEN's board has a **watchdog**, a timer that restarts the NAS if the system stops responding. UGOS keeps resetting that timer. Another system may not, and then the NAS restarts after a few minutes, possibly halfway through a copy.

I turned it off in the BIOS before doing anything else. On my NAS, Ctrl+F2 opens the BIOS during startup.

I also left the hard drives out until Proxmox was installed. The internal SSD and the USB stick were then the only disks connected, and the installer lets you leave the stick out. **A disk that isn't connected can't be wiped by mistake.**

## Copy the whole disk

I started the NAS from a USB stick with [GRML](https://grml.org), a Linux system for repairs. The internal disk wasn't in use, so nothing would change while I copied it. GRML let me set a temporary password and start SSH.

First, find the right disk. Check its size and model, not just its name:

```sh
lsblk -o NAME,SIZE,MODEL,FSTYPE
```

Then I ran this from Linux on my PC (WSL, in Windows). Here, `nas.example.com` stands for the NAS:

```sh
ssh root@nas.example.com \
  'dd if=/dev/nvme0n1 bs=4M status=progress | tee >(sha256sum > /tmp/disk.sha256) | zstd -T0' \
  > nas-system.img.zst
```

Everything inside the quotes runs on the NAS:

1. `dd` reads the whole disk.
2. `tee` sends the data two ways: to `sha256sum`, which calculates its checksum, and on to the next step.
3. `zstd` compresses it before it crosses the network.

The compressed copy is saved on my PC. The 128 GB disk became a file of **less than 3 GB**, because most of the disk was empty and that empty space compressed to almost nothing.

> [!warning]
> Don't run this in Windows PowerShell 5.1. Its `>` treats the output as text and changes it, which ruins the copy. I used WSL.

## Check the copy

A copy you haven't checked might not be a copy. First I printed the checksum of the original disk:

```sh
ssh root@nas.example.com cat /tmp/disk.sha256
```

Then I decompressed the file and calculated its checksum, without writing it to a disk:

```sh
zstd -dc nas-system.img.zst | sha256sum
```

**The two matched.** The file holds exactly the data that `dd` read from the disk.

To restore it, start GRML on the NAS again, check the disk's name again and send the data the other way:

```sh
zstd -dc nas-system.img.zst | ssh root@nas.example.com 'dd of=/dev/nvme0n1 bs=4M status=progress conv=fsync'
```

This **overwrites the whole disk**. I haven't needed to restore it, so the checksum proves that the file is right, not that I've practised the recovery. The image also holds the old system's settings and may include passwords, so store it as carefully as any other private backup.

## Install Proxmox

I installed Proxmox on that SSD with ZFS, as a pool on a single disk. With only one copy of the data, ZFS can detect damage but usually can't repair it. That's fine for a system I can reinstall. The files I care about need a pool with redundancy, **and** backups.

## A way back makes it easier to start

Copying the disk took one command, and checking it took two more. After that, choosing a new system no longer felt permanent. If I'd picked the wrong one, I still had the original.

## Links

- [Debian wiki: installing on UGREEN NASync](https://wiki.debian.org/InstallingDebianOn/Ugreen)
- [Proxmox VE: ZFS on Linux](https://pve.proxmox.com/wiki/ZFS_on_Linux)
- [GRML](https://grml.org) and [Ventoy](https://www.ventoy.net), which put it on my USB stick
