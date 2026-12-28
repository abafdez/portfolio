---
title: A ZFS pool for a family NAS
draft: true
date: 2026-11-24
tags: [homelab, nas, zfs, storage]
description: 'How I set up three disks for family files: pools, vdevs and datasets, when to use a dataset instead of a folder, and the choices that are hard to change later.'
---

I had three used 3 TB disks, and a whole family's files to put on them. ZFS has a lot of settings, but only a few mattered at the start. The important part was knowing **which choices I could change later**.

The names and commands here are examples, not a copy of my setup.

## Check used disks first

I ran two checks before creating anything:

- **SMART health.** Reallocated, pending and uncorrectable sectors were all at zero, and the short self-tests passed. The disks had between about 2,700 and 16,000 hours of use. None of that guarantees a healthy future, but a bad result would have been a good reason to stop.
- **How they write data.** These are **CMR** disks. **SMR** disks overlap their tracks, which can make large rewrites very slow. ZFS does one of those when it rebuilds a replaced disk. In this WD Red range, my `EFRX` models are CMR and the `EFAX` ones are SMR, but check the exact model because the names vary.

## Pool, vdev and dataset

ZFS has three layers:

1. Disks form a **vdev**.
2. One or more vdevs form a **pool**.
3. **Datasets** are filesystems that share the pool's space.

My three disks form one **RAIDZ1** vdev. The space of roughly one disk goes to parity, which leaves about 5.2 TiB to use. The pool can survive losing one disk. Until that disk is replaced and rebuilt, losing a second one would lose the whole pool.

I used `ashift=12`, which suits disks with 4K sectors, and **zstd** compression.

## A dataset where the rules differ

A dataset looks like a folder, but it can have its own snapshots, limits, compression and permissions. That gave me a simple rule: **use a dataset where the rules differ, and a folder everywhere else**.

| Data                                        | Why it needs different rules             |
| ------------------------------------------- | ---------------------------------------- |
| Documents, with one dataset per person      | Private, small and impossible to replace |
| Photos                                      | Large files, also impossible to replace  |
| Films                                       | Large files that I can get again         |
| Virtual machine disks                       | Lots of small writes                     |
| Files shared with people outside the family | Temporary, with a size limit             |

Music and audiobooks can be folders in the same dataset if you look after them in the same way.

## The settings I changed

**`recordsize`** is the maximum size of the blocks a file is split into. I set it to 1M for large media files. For documents and mixed files, I kept the default of 128K. Changing it only affects files written afterwards.

**Compression** is zstd for most data. Documents and uncompressed TIFF images can shrink a lot, while JPEG photos and most videos barely change because they're already compressed. For virtual machine disks, I chose the lighter **lz4**.

**A quota** limits how much space a dataset can use. **A reservation** sets space aside for it. They solve opposite problems:

```sh
zfs create -o quota=200G tank/exchange
zfs create -o refreservation=100G -o mountpoint=none tank/reserved
```

The first stops one dataset from filling the pool. The second is an empty dataset that **holds back 100 GB for emergencies**. ZFS slows down as a pool gets very full, and it needs some free space even to delete files. If the rest fills up, I can release that reservation to give myself room to clean up.

## Why snapshots take so little space

ZFS never changes data in place. It writes the new version somewhere else and then points to it, which is called **copy-on-write**.

A snapshot tells ZFS to keep the blocks in use right now. It starts out almost empty and grows as files are changed or deleted, because their old blocks have to stay.

That also means deleting a large file doesn't free its space while a snapshot still needs it. So I don't take snapshots of films, which I could get again.

## What's hard to change

| Choice                                       | Can it change later?                 |
| -------------------------------------------- | ------------------------------------ |
| Compression, `recordsize`                    | Yes, but only for newly written data |
| Quotas and reservations                      | Yes                                  |
| Adding a disk to a RAIDZ vdev                | Yes, from OpenZFS 2.3                |
| Turning RAIDZ1 into RAIDZ2                   | No                                   |
| Removing a disk to make a RAIDZ vdev smaller | No                                   |
| A vdev's `ashift`                            | No                                   |

If a vdev choice turns out wrong, you usually have to create a new pool and copy everything across. Spend your time on those choices and don't worry too much about the rest.

## RAIDZ isn't a backup

Each protection covers a different problem:

- **RAIDZ1** covers one failed disk.
- **Snapshots** cover a file changed or deleted by mistake, while the pool still works.
- **Backups on another machine** cover losing the whole NAS, and **a copy somewhere else** also covers a fire or theft.

Snapshots are in the same pool as the files, so losing the pool means losing both. Check that your most important data has all the protection it needs, and **test restoring it**.

## Links

- [OpenZFS: basic concepts](https://openzfs.github.io/openzfs-docs/Basic%20Concepts/index.html)
- [OpenZFS: dataset properties](https://openzfs.github.io/openzfs-docs/man/master/7/zfsprops.7.html)
- [OpenZFS: `zpool attach`](https://openzfs.github.io/openzfs-docs/man/master/8/zpool-attach.8.html), which can add a disk to a RAIDZ vdev
- [Proxmox VE: ZFS on Linux](https://pve.proxmox.com/wiki/ZFS_on_Linux)
