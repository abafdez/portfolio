---
title: Moving my home routing to OPNsense
draft: true
date: 2026-11-22
tags: [homelab, opnsense, networking]
description: One box now does all the routing at home, and my old router is a switch and Wi-Fi access point. What went wrong on the way, and where I should have looked first.
---

My old router did everything: internet, Wi-Fi, addresses and firewall. I wanted separate networks for different kinds of device, and one place to manage them. So I moved the routing to [OPNsense](https://opnsense.org), on a small fanless PC with an Intel N100 and six 2.5 GbE ports.

## One box routes

OPNsense now makes the internet connection, routes between networks, hands out addresses and runs the firewall. The old router runs [OpenWrt](https://openwrt.org) and has two simpler jobs: network switch and Wi-Fi access point.

A single cable carries several networks between the two, each one a **VLAN**. Every packet on that cable has a tag saying which network it belongs to. OpenWrt has a bridge for each VLAN, which joins its tag to the right ports and Wi-Fi networks. Adding a Wi-Fi network no longer means adding another router.

The addresses follow the same pattern on every network: one for the gateway, a block for DHCP, and the rest for devices with a fixed address. When something breaks, the address alone tells me a lot.

## The first install broke itself

I first installed OPNsense on the UFS filesystem. Soon, `pkg install` started crashing with segmentation faults. Bad memory was the obvious suspect, but Memtest found nothing in three passes. The evidence pointed to a corrupted install, though I never found out what had corrupted it.

I reinstalled on **ZFS**, on the same single disk. That brings two things:

- **Checksums:** ZFS can tell when data has been damaged. With a single disk and no second copy, it usually can't repair it.
- **Boot environments:** I can go back to an earlier system if an update goes wrong.

Neither replaces a backup of the configuration.

## The Wi-Fi problem that wasn't in the Wi-Fi

After the move, some devices joined the Wi-Fi but never got an address. I had just rebuilt the access point, so I blamed that. I spent a long time checking its bridges, tags and wireless settings.

The cause was in OPNsense. Dnsmasq, which hands out the addresses, had an address range for every network, but **it wasn't listening on all of their interfaces**. Devices on the others asked for an address and nobody answered.

A range says which addresses to give out. The interface list says where to listen for requests. You need both.

Next time, I'll follow the request in order:

1. Is the DHCP service listening on this interface?
2. Does the request reach OPNsense? A packet capture will show it.
3. Only if it doesn't, check the VLAN tags, the bridges and the Wi-Fi.

## When the web page doesn't save

On OpenWrt, restoring a backup from the web interface didn't reliably apply my changes. Editing the files in `/etc/config/` directly did.

OpenWrt's failsafe mode helps when a setting locks you out, but it doesn't start the normal services. It's for fixing files, not for testing whether the fix works. For that, you have to restart normally.

## What I'd keep in mind

Having one box in charge of routing made this problem easier to understand, but only once I looked there. **Check the box that makes the decision before the ones that carry the traffic.**

## Links

- [OPNsense: DHCP with Dnsmasq](https://docs.opnsense.org/manual/dnsmasq.html)
- [OpenWrt: DSA mini tutorial](https://openwrt.org/docs/guide-user/network/dsa/dsa-mini-tutorial), on VLANs and bridges
- [OpenWrt: failsafe mode](https://openwrt.org/docs/guide-user/troubleshooting/failsafe_and_factory_reset)
