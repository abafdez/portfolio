---
title: One backup server for two Proxmox hosts
draft: true
date: 2026-11-26
tags: [homelab, proxmox, backup, nas]
description: One Proxmox Backup Server can look after two machines without mixing up their backups. How I set up namespaces and users, why pruning does not free the space straight away, and what backups on the same machine cannot protect.
---

I have Proxmox on two machines, a NAS and a mini PC. Both need somewhere to back up their containers and virtual machines, which Proxmox calls **guests**. Saving backup files to a shared folder would work, but I chose [Proxmox Backup Server](https://pbs.proxmox.com/docs/) (PBS).

One PBS is enough for both machines. The important part is **keeping their backups apart**.

The names, numbers and paths below are examples.

## Why not use a shared folder?

Proxmox can save a full backup of each guest to a shared folder. That's simple, but each backup stores most of the same data again.

PBS splits backups into **chunks** and stores each identical chunk only once. If little has changed since the last backup, the new one needs little extra space. Each backup can still be restored on its own. PBS can also check that the stored data is still intact.

It's another service to look after, though. If you only have one or two small guests, a shared folder may be all you need.

## Put it next to its storage

PBS runs in an unprivileged container on the NAS, where the backups are stored. The storage is available in the container through a **bind mount**, so PBS doesn't need to reach it over the network.

An unprivileged container's root user is user 100000 on Proxmox. Before mounting the **new, empty** dataset, I gave it to that user:

```sh
chown -R 100000:100000 /tank/backups
pct set 102 -mp0 /tank/backups,mp=/mnt/datastore
```

> [!warning]
> `-R` changes the owner of everything in that folder. Check the path, and don't run this on a folder that's already in use.

In the container, the folder appeared to belong to `root`, as it should. I then added it to PBS as a **datastore**, the place where PBS keeps backups.

The container's own disk is on the NAS's system storage. It holds PBS itself, while the backups are in the datastore.

## A namespace for each machine

Proxmox identifies guests by number, and two separate machines can use the same one. If both have a guest 101, their backups shouldn't end up in the same place.

**Namespaces** solve that. Think of them as separate sections of one datastore:

```text
backups
├── host-a
│   └── ct/101
└── host-b
    └── ct/101
```

They share the same stored chunks, so PBS doesn't have to store a chunk again when it's the same on both machines.

## A user for each machine

Namespaces keep backups organised. **Permissions** control who can use them. Each machine has its own PBS user, with the `DatastoreBackup` role **only on its own namespace**.

That role can create backups and restore the ones it owns. It isn't meant for deleting old backups, which PBS handles itself. If someone gets one machine's login details, its permissions don't give them access to the other machine's backups.

That only holds if neither user has wider permissions somewhere else. Check the **effective permissions** in PBS, not just the one you've added.

On each machine, I added PBS as storage, with its own user and namespace. Then I opened the storage's content page. A list with no backups and **no errors** was a good sign, because Proxmox had connected, signed in and read the namespace. It doesn't prove that backups can be made or restored.

## Back up new guests automatically

Each backup job includes **all guests**, instead of a list I choose by hand. If I add one later, it's included without my having to remember.

There's one exception. The NAS's job leaves out the PBS container, because backing it up to itself would be circular. Write down how to rebuild it, and keep any encryption keys and passwords **somewhere else**. If you ever need to rebuild PBS, they can't only be inside it.

The two machines' jobs also start at different times, so they're less likely to compete for the NAS.

## Pruning doesn't free the space

Removing old backups takes two steps:

1. **Pruning** decides which backups to keep and removes the others from the list.
2. **Garbage collection** finds the chunks that no backup needs any more and deletes them.

Other backups may still need a chunk, so PBS can't delete it just because one backup has gone. It also waits a little over **24 hours** after a chunk was last used, to protect backups that are still running. That's why the space may not come back straight away, even after garbage collection.

You need to schedule **both**. I created one prune job that starts at the top level and includes every namespace below it. It also covers any I add later, as long as they can all follow the same rules. Garbage collection is set separately, in the datastore's settings.

Keeping 20 backups doesn't mean using 20 times the space. The total depends on how much the data changes, so check the datastore's real usage rather than multiplying.

## What it can't protect

A backup server on one of the machines it backs up doesn't protect them equally. This is what **any setup with that one server, and no other copies,** covers:

| What goes wrong                       | Mini PC guests                                   | NAS guests                                       |
| ------------------------------------- | ------------------------------------------------ | ------------------------------------------------ |
| A bad update or a deleted file        | Covered                                          | Covered                                          |
| The mini PC fails                     | Covered                                          | Not affected                                     |
| The NAS or its storage fails          | Their backups are lost, but the originals aren't | The originals and their backups may both be lost |
| A fire or theft affects both machines | Not covered                                      | Not covered                                      |

Anything marked "not covered" or "lost" needs a second copy. "Covered" means that you have a good, recent backup and can restore it. **When a backup is on the same machine as the original, it can't protect against losing that machine.** You need another copy on a different machine, and one in another place to cover a fire or theft. PBS can use sync jobs to copy backups to another PBS.

The firewall is separate too. It isn't a Proxmox guest, so these jobs don't include it. It needs its own configuration backup, stored privately because it contains secrets.

## A backup isn't finished until you restore it

A successful backup job only shows that data was saved. Restore a guest with a **different number and its network disconnected**, so it can't clash with the original. Start it and check that the data you need is there.

Do that before you need it, and again from time to time. **The goal isn't to have backups. It's to be able to restore them.**

## Links

- [Proxmox Backup Server: storage and namespaces](https://pbs.proxmox.com/docs/storage.html)
- [Proxmox Backup Server: users and permissions](https://pbs.proxmox.com/docs/user-management.html)
- [Proxmox Backup Server: pruning and garbage collection](https://pbs.proxmox.com/docs/maintenance.html)
- [Proxmox Backup Server: sync jobs](https://pbs.proxmox.com/docs/managing-remotes.html)
