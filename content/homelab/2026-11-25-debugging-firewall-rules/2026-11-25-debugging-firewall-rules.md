---
title: "Debugging firewall rules: what the list doesn't tell you"
draft: true
date: 2026-11-25
tags: [homelab, opnsense, firewall, networking]
description: 'A firewall rule can look right and still do nothing. Four checks helped me find out why: the port, the kind of failure, the rules actually loaded and the address mask.'
---

A list of firewall rules shows what you meant to happen. When the network does something else, reading the list again rarely helps, because you tend to see what you meant to write.

These are four checks I used while setting up OPNsense. The addresses are examples.

## 1. Is the port on the right side?

I had a rule to let devices use DNS and NTP. Its ports were correct, but they were in the **source** port field instead of the **destination** port. I'd made the mistake while copying another rule.

A client normally connects _from_ a temporary, high-numbered port _to_ the service's known port:

```text
192.0.2.25:51514  →  192.0.2.1:53
     source          destination
```

A rule that asks for source port 53 will almost never match that request. The request carries on down the list and may be blocked by a later rule. To say **which service a device can use**, set the destination port.

I missed it on the rule's own page, but found it in an export. OPNsense can export rules as a CSV file, and with similar rules on neighbouring lines, the one that's different is easy to spot. It's also a much smaller file than the full configuration, which contains secrets. Even so, it describes your network, so don't share it publicly.

## 2. Does it time out, or fail at once?

How a connection fails is a clue:

| What you see                       | What it may mean                                                                   |
| ---------------------------------- | ---------------------------------------------------------------------------------- |
| It waits, then times out           | Something dropped the traffic without replying, as a **Block** rule does           |
| "Connection refused" straight away | Something replied, such as a **Reject** rule or a device with nothing on that port |

This command tries one TCP port and gives up after five seconds:

```sh
nc -vz -w 5 192.0.2.10 443
```

If you expect a Block and get an instant refusal, something else may have replied. A timeout doesn't prove that your rule works, though. The device could be off, or its reply could be getting lost. Check the firewall's log to see which rule handled the connection.

I also like to **test a block before adding an exception to it**. If the exception is there first, a successful connection tells you nothing about the block.

## 3. Is the rule actually loaded?

Once, traffic was getting through where the rules I could see should have stopped it. The order was right, and I'd reset the firewall's states, so old connections weren't the reason. The live log showed nothing either, but a packet capture proved that the traffic was passing.

OPNsense's firewall is called `pf`, and this command shows the rules it has loaded:

```sh
pfctl -vvsr
```

The problem went away around the time I ran it. **I can't prove why.** The command only displays the rules, so it shouldn't have fixed anything. My best guess is that a change had been saved but not applied, and was applied around then. I repeated the test afterwards, and the traffic was blocked as it should be.

Since then, I check in this order:

1. Apply the change.
2. Reset the states for that traffic. Existing connections can outlive a rule change.
3. Test it again.
4. If it's still wrong, compare the rules on the page with the ones `pf` has loaded.

## 4. Does the address have its mask?

The last one was a NAT rule, which changes addresses as traffic goes through. I needed it to reach a device that had no route back to my network. With NAT, the device would see an address on its own network and could reply to it.

For the destination, I had entered the network's address with no mask:

| What I entered    | What it matches                        |
| ----------------- | -------------------------------------- |
| `198.51.100.0`    | That one address (`/32`)               |
| `198.51.100.0/24` | The whole network, from `.0` to `.255` |

The rule was valid, but it never matched the device at `198.51.100.1`. A packet capture on the outgoing interface showed packets leaving with their **original source address**, so NAT wasn't changing them. Adding `/24` fixed it.

## Look at what's happening

Each check looks at something different:

- **An export** makes differences between rules easier to see.
- **The kind of failure** suggests whether something replied.
- **`pfctl`** shows the rules that are loaded.
- **A packet capture** shows what is on the wire.

Then test twice: **what should work, and something similar that shouldn't**. If you only test the first, a rule that allows everything looks perfect.

## Links

- [OPNsense: firewall rules](https://docs.opnsense.org/manual/firewall.html)
- [OPNsense: network address translation](https://docs.opnsense.org/manual/nat.html)
- [FreeBSD: `pfctl`](https://man.freebsd.org/cgi/man.cgi?query=pfctl&sektion=8)
