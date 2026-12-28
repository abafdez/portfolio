---
title: ZFS snapshots as Previous Versions in Windows
draft: true
date: 2026-11-25
tags: [homelab, nas, zfs, samba]
description: Right-click a file in Windows and go back to an older version, straight from a ZFS snapshot. How to choose what to keep with sanoid, and match its names in Samba.
---

Snapshots are more useful when people can restore their own files. Windows already has a place for that: the **Previous Versions** tab in a file's properties.

Two tools make it work. [sanoid](https://github.com/jimsalterjrs/sanoid) takes and deletes ZFS snapshots, and Samba's `shadow_copy2` module shows them to Windows. The names and retention times below are examples.

## Decide what to keep

Not everything needs the same snapshots:

| Data                   | Example of what to keep                                        |
| ---------------------- | -------------------------------------------------------------- |
| Documents              | Hourly for a day, daily for a month and monthly for six months |
| Photos                 | The same, with a year of monthly ones                          |
| Temporary shared files | Daily for a week                                               |
| Films and downloads    | None                                                           |

A snapshot keeps the space used by deleted files. That's worth it for a document, but not for a film you could get again.

In sanoid, each policy is a template:

```ini
[tank/documents]
	use_template = documents
	recursive = yes
	process_children_only = yes

[template_documents]
	frequently = 0
	hourly = 24
	daily = 30
	weekly = 0
	monthly = 6
	yearly = 0
	autosnap = yes
	autoprune = yes
```

`recursive` includes the datasets inside `tank/documents`. With `process_children_only`, sanoid skips `tank/documents` itself, which is useful if it's only there to hold the others.

> [!tip]
> Set every type of snapshot, even the ones you don't want. Anything you leave out uses sanoid's defaults. At the time of writing, that includes 48 hourly and 90 daily snapshots.

The Debian package runs sanoid on a timer, which can be more frequent than its snapshots. Each time, sanoid works out which snapshots to take or delete.

## Check that Samba can see them

ZFS puts the snapshots in a hidden folder in each dataset:

```sh
ls /srv/family/.zfs/snapshot
```

You can open `.zfs` by name even though it doesn't appear in normal listings. My Samba runs in a container, so I ran this **inside the container, as one of the users who would restore files**. If that user can't open the folder, Windows won't be able to either.

I got stuck on a small detail here. I opened a shell with `pct enter`, and even root couldn't read some of the shared folders. That shell didn't have root's extra groups. `su -` starts a full login, which loads them:

```sh
su -
id
```

`id` shows which groups you have.

## Match the names

sanoid's snapshots have names like this:

```text
autosnap_2026-11-25_01:22:52_hourly
```

Samba needs to find the date in that name. These settings go in the share:

```ini
vfs objects = shadow_copy2
shadow:snapdir = .zfs/snapshot
shadow:sort = desc
shadow:snapprefix = ^autosnap
shadow:delimiter = _
shadow:format = _%Y-%m-%d_%H:%M:%S
shadow:localtime = yes
```

| Setting      | What it does                                             |
| ------------ | -------------------------------------------------------- |
| `snapdir`    | Says where the snapshots are                             |
| `sort`       | Puts the newest first                                    |
| `snapprefix` | Matches the start of the name, `autosnap`                |
| `delimiter`  | Marks where the date begins. `format` starts with it too |
| `format`     | Describes how the date and time are written              |
| `localtime`  | Says that the names use local time rather than UTC       |

If the share already has modules in `vfs objects`, add `shadow_copy2` to them. Replacing that line turns the others off. If Samba keeps its shares in the registry, as Cockpit's module does, set these with `net conf setparm`. I left Cockpit's own Shadow Copy option off, because my settings had to match sanoid's names.

### Shares with several datasets

By default, Samba looks for snapshots where the share starts. If the share has more datasets inside it, each one has its own `.zfs/snapshot` folder. For those, Samba's manual describes two settings that work together:

```ini
shadow:snapdirseverywhere = yes
shadow:crossmountpoints = yes
```

The first makes Samba look in the current folder and the ones above it. The second lets that search continue past the point where a dataset is mounted, and the manual says it **only works with the first one on**. Both need a relative `snapdir`, like the one above. Test a file in each dataset, not just one at the top of the share.

## Test the server first, then Windows

Change a file after a snapshot, and wait for another one. Then ask Samba which versions it can see:

```sh
smbclient //files.example.com/family -U sam -c 'allinfo "notes.txt"'
```

Each version has a label that starts with `@GMT-`. Those labels are in **UTC**, so their times may not match your clock. That's normal.

In my case, the server listed the versions, but Windows didn't show them at first. That was a useful clue: the snapshots, names and permissions were working on the server. Windows can keep a Samba connection open after the share's settings change, so start with a fresh connection before changing anything else. Save your work, close any files open from the NAS and sign out of Windows, or restart it.

**Previous Versions now works in Windows.** Right-click a file, choose **Properties**, open **Previous Versions** and choose one. Open it or copy it somewhere else first, to check that it's the right one before you replace the current file.

## Easy to restore, but not a backup

Anyone who can use the share can now recover a file without asking me. The snapshots are still in the same pool as the original files, though. If the pool is lost, both are gone, so **important files still need a backup somewhere else**.

## Links

- [sanoid](https://github.com/jimsalterjrs/sanoid) and its [default settings](https://github.com/jimsalterjrs/sanoid/blob/master/sanoid.defaults.conf)
- [Samba: `shadow_copy2`](https://www.samba.org/samba/docs/current/man-html/vfs_shadow_copy2.8.html)
- [OpenZFS: `zfs snapshot`](https://openzfs.github.io/openzfs-docs/man/master/8/zfs-snapshot.8.html)
