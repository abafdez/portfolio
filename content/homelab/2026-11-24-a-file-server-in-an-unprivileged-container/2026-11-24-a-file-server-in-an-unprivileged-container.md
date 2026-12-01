---
title: A file server in an unprivileged container
draft: true
date: 2026-11-24
tags: [homelab, nas, proxmox, samba]
description: Running Samba in an unprivileged Proxmox container adds protection, but file owners need some care. Then one of Debian's default shares sent people to the wrong folder.
---

Proxmox doesn't have a page for shared folders, so I needed a file server. I could have installed Samba straight on Proxmox, but many devices connect to it. If someone broke into it, I didn't want them to land on the system that controls all my storage.

So Samba runs in an **unprivileged container**. For a web interface, I added Cockpit with 45Drives' modules. The overall approach comes from [apalrd's guide](https://apalrd.net/posts/2023/ultimate_nas).

All the names, numbers and paths below are examples.

## Why unprivileged?

Linux identifies users by number, and root is 0. An unprivileged container shifts those numbers. By default, Proxmox adds 100000:

| In the container | On Proxmox |
| ---------------- | ---------- |
| root, `0`        | `100000`   |
| user `3000`      | `103000`   |

If someone got out of the container as root, Proxmox would treat them as user 100000, who has no special permissions. That isn't perfect protection, because containers share the Proxmox kernel and still have access to the folders you give them. It's one more barrier.

The downside is that files stop matching their owners. If user 3000 owns a file on Proxmox, the container has no user for that number and shows the owner as `nobody`.

## Let some numbers through

The fix is to leave **only the users and groups you need** unchanged. This example lets through users 3000 to 3004, their own groups with the same numbers, and a shared group, 4000. It goes in the container's file, `/etc/pve/lxc/101.conf`:

```text
lxc.idmap = u 0 100000 3000
lxc.idmap = u 3000 3000 5
lxc.idmap = u 3005 103005 62531
lxc.idmap = g 0 100000 3000
lxc.idmap = g 3000 3000 5
lxc.idmap = g 3005 103005 995
lxc.idmap = g 4000 4000 1
lxc.idmap = g 4001 104001 61535
```

Each line has the type (`u` for users, `g` for groups), the first number in the container, the first on Proxmox, and how many to map. **Each type has to add up to 65536**, with no gaps or overlaps.

Proxmox also has to allow root to use those numbers. Add these lines, and keep the ones already there:

```text
# /etc/subuid
root:3000:5

# /etc/subgid
root:3000:5
root:4000:1
```

Root isn't in the list, so it's still shifted. Files that belong to Proxmox's root still show up as `nobody` in the container. That's **the protection working**. For shared folders, access comes from the group instead.

## One mount per dataset

A **bind mount** makes a Proxmox folder available in the container. ZFS datasets inside other datasets are separate filesystems, and mounting the parent didn't include them. So each one I share has its own mount:

```sh
pct set 101 -mp0 /tank/documents/family,mp=/srv/family
pct set 101 -mp1 /tank/media/photos,mp=/srv/photos
```

With the container's protection option on, Proxmox wouldn't let me add mounts. I turned it off, added them and turned it back on.

## Permissions for a shared folder

In a shared folder, anyone in the group should be able to edit any file. On Proxmox, that means:

```sh
chown root:4000 /tank/documents/family
chmod 2770 /tank/documents/family
setfacl -m d:g::rwx,d:o::- /tank/documents/family
```

- The `2` in `2770` is the **setgid** bit: new files get the folder's group, not the group of whoever created them.
- `setfacl` sets **default permissions** for new files. You may need to install the `acl` package first.

Private folders are simpler, because only their owner can open them. Accounts only have a Samba password and can't open a shell.

## Samba had other ideas

Even with that default ACL, new files in the shared folders **couldn't be edited by the rest of the group**. The cause was Samba's `create mask`, which limits the permissions on new files. Its default, `0744`, takes away the group's write permission.

Each shared folder needed these settings:

```ini
create mask = 0660
directory mask = 2770
```

They only affect new files, so I fixed the existing ones separately. Check the path carefully, because this changes everything inside the folder:

```sh
chmod -R g+rwX /tank/documents/family
```

The capital `X` lets people open folders, without making ordinary files executable.

## The share that went to the wrong folder

The strangest problem was with the private shares. On my phone, mine opened as an empty folder, and every attempt to save something failed with `ACCESS_DENIED`. The family share worked perfectly.

It looked like a permissions problem, but it wasn't. I listed the folder and tried to upload a file from the command line. Here, `sam` is both the user and the share:

```sh
smbclient //files.example.com/sam -U sam -c 'ls; put test.txt'
```

The list included `.bashrc`, and the disk size shown was 8 GB. That was the container's own disk, not the NAS. **I was connected to a different folder.**

Debian's default Samba configuration includes a special share called `[homes]`. It creates a share for each user, with their username, that opens their home folder. By default, it's read-only. My private shares had the same names as their users, so the two clashed.

I backed up `smb.conf`, removed the `[homes]` section and restarted Samba. I also removed the default printer shares, which I didn't need. Cockpit's file sharing module keeps its shares in **Samba's registry**, not in that file, so they weren't affected. This command lists them:

```sh
net conf list
```

## If it doesn't appear in Windows

Windows finds devices for its Network page with messages that don't normally pass between networks. If the NAS is on a different one, it may not appear even though the share works. Map a network drive using the server's name instead.

## First, check which folder it is

I'd spent a lot of time on permissions, so I thought they were the cause. The contents of the folder and the size of its disk told me more than the error did. **Before you fix a folder's permissions, make sure it's the right folder.**

## Links

- [apalrd: Ultimate NAS with Proxmox, LXC and Cockpit](https://apalrd.net/posts/2023/ultimate_nas)
- [Proxmox VE: unprivileged LXC containers](https://pve.proxmox.com/wiki/Unprivileged_LXC_containers)
- [Samba: `smb.conf`](https://www.samba.org/samba/docs/current/man-html/smb.conf.5.html)
- [45Drives: Cockpit file sharing](https://github.com/45Drives/cockpit-file-sharing)
