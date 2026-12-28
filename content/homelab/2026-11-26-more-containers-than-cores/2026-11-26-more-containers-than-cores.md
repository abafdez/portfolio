---
title: More containers than cores
draft: true
date: 2026-11-26
tags: [homelab, proxmox, containers]
description: Ten containers with two cores each can share an eight-core machine. In Proxmox, those numbers are limits, not reservations, but running out of memory is very different from running out of CPU.
---

Before adding more services to my mini PC, I had a question: **could ten containers with two cores each run on eight physical cores?**

That adds up to twenty cores, so it sounds impossible. It isn't, because a container doesn't reserve its cores.

This post is about how Proxmox's limits work. It isn't a test of how many services my mini PC can run.

## A limit isn't a reservation

Proxmox's LXC containers use a Linux feature called **cgroups** to limit what they can use:

- **`cores: 2`** means the container can use up to two cores at once. They aren't set aside for it.
- **`memory: 1024`** means it can use up to 1024 MB of memory. If it's using 150 MB, the rest of that limit isn't taken away from anyone else.

Home services spend a lot of time waiting. If only two of those ten containers are busy, they use four cores at most. The limits add up to twenty, but the machine isn't doing twenty cores' worth of work.

Virtual machines share CPU time too, but memory works differently. Each one runs its own operating system, which may use spare memory as a cache. Once it has used that memory, the host may not get it back even when the programs inside no longer need it. Features such as **ballooning** can return some, but you can't count on it as you would with a container that isn't using its limit.

## Too much CPU: everything slows down

If all ten containers are busy at once, they want up to twenty cores and there are only eight. Linux shares the CPU time between them. Pages take longer to load and jobs take longer to finish, but **a busy CPU doesn't normally make Linux stop a program**.

Slow can still be a problem. A service may take so long that other programs stop waiting for it, so check the ones that need to answer quickly.

## Too much memory: something stops

Memory can't be shared out in turns in the same way. There are two different problems:

1. **One container reaches its own limit.** Linux tries to free some of that container's memory. If it can't, it may stop a program **inside that container**.
2. **The whole machine runs out.** Linux may stop a program **anywhere on it**, even in a container that's under its own limit.

Linux's **out-of-memory (OOM) killer** does this. Swap can delay it by moving some memory to disk, but that can make everything much slower. It isn't a replacement for memory.

That gives me two rules:

- **CPU limits can add up to more than the machine has**, as long as the services aren't all busy together.
- **Be much more careful with memory.** Compare what the services really use when they're busy with what the machine has, and leave room for Proxmox, its file cache and sudden increases. ZFS also needs room for its cache.

If the memory limits add up to more than the machine has, that isn't a problem yet. It becomes one when **real use** gets too high.

## Who goes first?

Proxmox has three CPU settings for containers:

| Setting    | What it does                                            |
| ---------- | ------------------------------------------------------- |
| `cores`    | Sets how many cores the container can use               |
| `cpulimit` | Sets the most CPU time it can use. `0.5` is half a core |
| `cpuunits` | Sets its share when containers compete for the CPU      |

For example:

```sh
pct set 101 --cpuunits 200
pct set 102 --cores 2 --cpulimit 0.5
```

If container 101 is a web proxy, it gets a bigger share when the CPU is busy. Container 102 can use up to two cores, but its total CPU time can't go above half a core.

**`cpuunits` only matters when containers are competing.** If the CPU is free, a container with a low number can still use it. `cpulimit` always applies, even when the rest of the CPU is doing nothing. For a background job, a lower `cpuunits` is often better: it can use spare CPU time without getting in the way as much.

Check which version of cgroups your system uses, because it changes the scale. The default is **100 in cgroup v2** and **1024 in v1**. My notes said 1024, which is out of date for a system with v2. There, that number would give a container about ten times the default weight. To check, run this on Proxmox:

```sh
stat -fc %T /sys/fs/cgroup
```

`cgroup2fs` means v2.

None of these settings makes a slow disk faster. If several jobs are waiting for the same disk, changing the CPU settings may not help.

## Do they need to run at the same time?

Some heavy jobs don't need to run all the time, such as converting video, analysing photos or hosting a game. If two of them would use too much memory together, run them at different times:

```sh
pct shutdown 103
pct start 104
```

`pct shutdown` lets programs close normally. `pct stop` ends them abruptly, like pulling the plug, so it's better kept for a container that won't shut down.

You can run commands like these on a schedule. The second job should only start if the first one **really has stopped**. Guessing how long that takes will eventually go wrong. Proxmox can also run a script when a container starts or stops, called a **hookscript**, but start with the simplest option you can check.

For small services that do very little most of the time, it usually isn't worth it. Stopping them saves little, and it's one more thing that can go wrong.

## Measure when it's busy

A quiet afternoon doesn't tell you what will fit. Look at the graphs in Proxmox over a normal week, including backups, updates and anything else that does a lot of work. These commands show what's happening now:

```sh
free -h
cat /proc/pressure/cpu
cat /proc/pressure/memory
```

In `free`, look at **available** rather than **free**. Linux uses spare memory as cache and can often give it back, so a low `free` number isn't necessarily a problem.

The other two files show **pressure**: how much time programs spend waiting for CPU or memory. In each one, the `some` line counts time when at least one program was waiting. If memory pressure stays high, you may have a problem even before anything is stopped.

## So, can ten fit?

For the CPU, **yes, if they aren't all busy at once**. When they are, they get slower. Memory depends on how much they really use together at their busiest, not on how many containers there are.

CPU limits help services share. **Memory limits need a plan for what happens when they're all busy.**

## Links

- [Proxmox VE: Linux containers](https://pve.proxmox.com/wiki/Linux_Container)
- [Proxmox VE: `pct`](https://pve.proxmox.com/pve-docs/pct.1.html)
- [Linux: cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html)
- [Linux: pressure information](https://docs.kernel.org/accounting/psi.html)
