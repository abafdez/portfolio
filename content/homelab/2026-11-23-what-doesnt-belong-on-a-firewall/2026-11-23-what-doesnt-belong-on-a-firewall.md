---
title: What doesn't belong on a firewall
draft: true
date: 2026-11-23
tags: [homelab, opnsense, architecture]
description: OPNsense has a plugin for almost everything. The whole house depends on that box, so here's how I decide what runs on it and what belongs on a server.
---

OPNsense has a long list of plugins, and it's tempting to install all the useful ones. But if the firewall goes down, so does the internet for the whole house. Anything else that runs on it can crash, use its CPU or need an update at a bad time.

So my rule is that **the firewall stays boring**.

## Does it need to be there?

Before I add anything, I ask three questions:

1. **Does it need the firewall's traffic, logs or rules to do its job?**
2. **If it uses a lot of CPU, does the whole network slow down?**
3. **If it breaks, can I still get in and fix things?**

## What runs on it

- **CrowdSec** reads logs on the firewall and blocks addresses there. It's useful because it's so close to the traffic.
- **The ACME client** gets and renews certificates. It does very little work.
- **node_exporter** shares the machine's statistics with a monitoring system. It's very light, and it only needs to be on if something collects them.
- **ntopng** shows which devices and apps use the network. It needs to see the traffic, but it's also the heaviest of the four, so I keep an eye on the CPU.

## What belongs on a server

- **DNS filtering**, such as AdGuard Home or Technitium. They're full applications, and the firewall can point devices to them.
- **The reverse proxy.** It works well close to the services it sends traffic to, and it changes whenever they do.
- **Dashboards.** The firewall can provide the data, but it doesn't need to store it or draw the charts.

I also left out **Zenarmor**. It inspects traffic in much more depth, which costs more CPU. On a fanless N100 that already routes and filters everything, it was the plugin most likely to slow the network down. I haven't measured that. If I ever try it, I'll compare network speed with it on and off.

## Don't hide the repair tools

A reverse proxy can put every web page behind tidy names and one certificate. The firewall's own page should be the exception. If the only way to it is through the proxy and the proxy fails, you can't use that page to fix the problem.

**What you need for a repair shouldn't depend on what might be broken.**

## Two things that saved me time

**Install everything, then restart once.** The new plugins' menus didn't always appear until I restarted OPNsense. Installing them all first meant a single interruption.

**ntopng needs Redis.** Its first page only said that the Redis plugin was missing. I installed `os-redis` and turned it on with the interface field **empty**, so Redis listens only on the machine itself. ntopng is on the same machine, so nothing else needs to reach Redis.

## Saying no is a decision too

A useful service isn't automatically a useful _firewall_ service. Moving it to a server doesn't make it less important. It just means that when it fails, it doesn't take the network down with it.

## Links

- [OPNsense: plugins](https://docs.opnsense.org/plugins.html)
- [CrowdSec on OPNsense](https://docs.crowdsec.net/docs/getting_started/install_crowdsec_opnsense/)
- [Prometheus node_exporter](https://github.com/prometheus/node_exporter)
