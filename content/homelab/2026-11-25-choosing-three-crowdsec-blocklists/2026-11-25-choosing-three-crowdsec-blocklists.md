---
title: Choosing three CrowdSec blocklists
draft: true
date: 2026-11-25
tags: [homelab, opnsense, crowdsec, security]
description: CrowdSec's free plan let me choose three blocklists from dozens. I looked for three different kinds of threat, then checked that the firewall was really blocking them.
---

[CrowdSec](https://www.crowdsec.net) reads logs, spots attacks and blocks the addresses behind them. You can also subscribe to blocklists, so some known bad addresses are blocked before they ever try anything on your network.

When I set it up, the free plan allowed **three** blocklists and the catalogue had more than forty. Plans and catalogues change, so this is about how I chose rather than a list to copy.

## How the parts fit together

On OPNsense, one plugin installs everything:

1. **The log processor** reads logs and looks for attacks.
2. **The local API** stores the decisions, such as "block this address for four hours".
3. **The firewall bouncer** puts those decisions into a table the firewall uses to block traffic.

Blocklists add decisions too. They don't replace the first step: CrowdSec keeps looking for attacks in your own logs.

## Three kinds of threat

Picking the three most popular lists could have given me the same kind of address three times. Instead, I chose a different threat for each one:

| List                              | What it covers                                    |
| --------------------------------- | ------------------------------------------------- |
| GreenSnow (from FireHOL)          | Scans and password guessing against many services |
| Cybercrime tracker (from FireHOL) | Servers that control infected devices             |
| Tor                               | Addresses where Tor traffic comes out             |

The first helps with everyday attacks from the internet. The second covers known control servers, which an infected device might try to contact. Whether a block stops those outgoing connections depends on the firewall rules, so check both directions rather than assuming it does.

Tor is different because using it isn't an attack. Many people need it for privacy. Blocking it made sense for a home network with no public website, but on a public site it could shut out real visitors.

## What I left out

- **Lists that overlapped.** One had a similar purpose to GreenSnow but covered less.
- **Protection for things I don't run**, such as spam in web forms or internet phone systems.
- **Lists about a single vulnerability** in software I don't use.
- **A list with no addresses in it.** It still had plenty of subscribers, so popularity doesn't show that a list is still being updated.

The catalogue mixes community lists with samples of CrowdSec's paid ones. Before subscribing, I checked **who maintains each list, what it covers and whether it has any addresses**.

You don't always need a subscription, either. Some providers publish their lists, and OPNsense can download one as a **URL table alias** for use in a firewall rule. Check the provider's terms of use first.

## Check the whole chain

A page that says "enabled" doesn't prove anything is blocked. I checked each step, starting with a test decision. Here it uses an address reserved for documentation:

```sh
cscli decisions add --ip 203.0.113.10 --duration 10m --reason "test"
cscli decisions list
cscli bouncers list
```

The decision should be in the first list, and the firewall bouncer in the second. Then check the firewall's own table:

```sh
pfctl -t crowdsec_blocklists -T show
```

The table is called `crowdsec_blocklists`. I tried `crowdsec` first and got an error saying it didn't exist. That was the wrong name, not a broken install.

If the test address isn't there yet, give the bouncer a moment to update. When you've finished, remove the decision:

```sh
cscli decisions delete --ip 203.0.113.10
```

> [!warning]
> Don't test with the address you're connecting from, or you could lock yourself out.

This shows that a decision reaches the firewall. It doesn't send any traffic from the blocked address, so it doesn't test the blocking rule itself. CrowdSec had also found two real port scanners on its own before I ran this test, so log detection was working too.

## Cover more, not the same thing twice

With only three choices, ask what each list adds to the others. Then follow a decision all the way to the firewall, because **that's where the blocking happens**.

## Links

- [CrowdSec on OPNsense](https://docs.crowdsec.net/docs/getting_started/install_crowdsec_opnsense/)
- [`cscli decisions add`](https://docs.crowdsec.net/docs/cscli/cscli_decisions_add/)
- [FireHOL IP lists](https://github.com/firehol/blocklist-ipsets)
- [OPNsense: aliases](https://docs.opnsense.org/manual/aliases.html)
