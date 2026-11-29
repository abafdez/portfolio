---
title: A wildcard certificate with nothing exposed
draft: true
date: 2026-11-23
tags: [homelab, opnsense, tls, dns]
description: Services inside a home network can have a trusted certificate without opening a port. Mine only covers one branch of my domain, so a leaked key doesn't put the rest at risk.
---

Web pages inside a home network often show a certificate warning. Clicking past it every time is a bad habit, because a real problem looks just the same.

I wanted certificates that browsers trust, **without making any of those pages reachable from the internet**. All it takes is a domain and a DNS provider with an API.

I also didn't want one certificate to cover my whole domain. Mine is for `*.home.example.com`, not `*.example.com`. (`example.com` stands for my real domain.)

## Two ways to prove you control a domain

Before [Let's Encrypt](https://letsencrypt.org) issues a certificate, you have to prove you control the domain. These are two of the ways to do it:

|                              | HTTP-01                    | DNS-01                              |
| ---------------------------- | -------------------------- | ----------------------------------- |
| What you do                  | Put a file on a web server | Add a TXT record to your DNS        |
| Port 80 open to the internet | Yes                        | No                                  |
| Wildcard certificates        | No                         | Yes                                 |
| What it needs                | A public web server        | A DNS provider, ideally with an API |

With **DNS-01**, Let's Encrypt looks for a TXT record, here at `_acme-challenge.home.example.com`. It never connects to the service that will use the certificate, so that service can stay entirely inside the network.

## Why `*.home`, not the whole domain

Any machine that uses a wildcard certificate needs its **private key**. If someone steals that key, they can pretend to be any name the certificate covers, as long as they can also send people's traffic to their own server. So the fewer names it covers, the less a stolen key can do:

| Name                   | `*.example.com` | `*.home.example.com` |
| ---------------------- | --------------- | -------------------- |
| `nas.home.example.com` | Not covered     | Covered              |
| `blog.example.com`     | **Covered**     | Not covered          |
| `shop.example.com`     | **Covered**     | Not covered          |

With `*.example.com`, a key stolen at home could be used to impersonate a public site. With `*.home.example.com`, **the damage stays in the home part of the domain**. I'd still have to revoke the certificate and replace it and its key, but the key wouldn't work for any other part.

It also leaves room for **public subdomains** later. `blog.example.com` can have its own certificate and key, on the server that runs it. Home and public services never need to share a key, and the name shows which side a service is on.

A wildcard covers exactly one level, so `*.home.example.com` doesn't cover `home.example.com` itself or `files.nas.home.example.com`.

## Setting it up in OPNsense

I used OPNsense's ACME client, with my DNS at Cloudflare:

1. In Cloudflare, create an API token **just for this certificate**. It should only be able to edit the DNS of the domain's zone.
2. In the ACME client, add a Let's Encrypt account.
3. Add a DNS-01 challenge that uses the token.
4. Request a certificate for `*.home.example.com`, with automatic renewal.
5. Issue it once by hand, and check that it appears with OPNsense's other certificates.

For each certificate, the client adds the TXT record and removes it afterwards.

## Replacing the old wildcard

The smaller certificate doesn't cancel the one for `*.example.com`. Nor does replacing the token: **the token and the certificate are separate, and each has to be revoked**. I replaced both, in an order that keeps everything working:

1. Create the new token, then use it to issue the `*.home.example.com` certificate.
2. Move the services to their new names and certificate, and check them.
3. Make sure that nothing still uses the old token or certificate, and that the new certificate can renew with the new token.
4. Revoke the old certificate, then delete it and every copy of its private key.
5. Revoke the old token in Cloudflare.

If the old token or key may have leaked, don't wait: revoke it straight away, even if something stops working for a while. Not every program checks whether a certificate has been revoked, so deleting the old key matters too.

## Names that only work at home

The certificate covers the names, but something still has to turn them into addresses. At home, that's Unbound, OPNsense's DNS resolver. Each **host override** gives a name an internal address:

```text
nas.home.example.com  →  192.0.2.10
```

The address above is only an example. The public DNS doesn't need an entry for that name. Devices at home get the answer from Unbound, provided they use it for their DNS.

## What to watch out for

**A separate token isn't a `home`-only token.** The new token is only _used_ for the `*.home` certificate, so I can revoke it without breaking anything else. But Cloudflare limits tokens by **zone**, not by subdomain. Whoever has it can still change any DNS record in `example.com`, and could pass the DNS-01 challenge for any name in it. Making `home.example.com` a zone of its own in Cloudflare needs an Enterprise plan.

I don't have one, and **for my homelab I accept that risk**. The smaller wildcard still does its job: if the certificate's key is stolen, it only works for the `home` names. The token needs the same care as before: only let it edit that zone's DNS, and never put it in a post, a screenshot or a repo.

If that risk is too much for you, you can keep the token away from the main domain. To do that, **delegate the challenge** to another domain that you only use for this. I haven't set this up, but these are the steps:

1. In the main domain, add a CNAME record from `_acme-challenge.home.example.com` to `_acme-challenge.example.net`. Here, `example.net` stands for the other domain. In Cloudflare, set the record to **DNS only**.
2. Create a token that can only edit the other domain's zone.
3. In the certificate's settings in OPNsense, set **DNS Alias Mode** to **Challenge Alias** and enter `example.net`.

That token can't change the main domain's DNS. It can still be used to pass the challenge for `*.home.example.com`, because that's what the CNAME allows, but not for names outside `home` that don't point there.

**Every copy of the key is a risk.** A smaller wildcard makes a leak less serious, not less likely. Copy the key to as few machines as you can.

**Certificates are public.** Let's Encrypt publishes the ones it issues in Certificate Transparency logs. With a wildcard, the log shows `*.home.example.com` rather than each service's name. It still shows your domain and its `home` part, so this isn't a way to hide it.

**Two clients can work side by side.** A reverse proxy could get its own certificate for the same domain. Let's Encrypt doesn't give a name to a single client, although its rate limits still apply.

## Keep each certificate small

A trusted certificate doesn't make a service public. **Who can reach it is still up to your network.** The certificate's names decide something else: how much a stolen key can be used for. Putting home services under their own name keeps that small, and leaves the rest of the domain free for public sites.

## Links

- [Let's Encrypt: challenge types](https://letsencrypt.org/docs/challenge-types/)
- [Let's Encrypt: Certificate Transparency logs](https://letsencrypt.org/docs/ct-logs/)
- [Cloudflare: create an API token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
- [Cloudflare: subdomain setup](https://developers.cloudflare.com/dns/zone-setups/subdomain-setup/), and the plan it needs
- [acme.sh: DNS alias mode](https://github.com/acmesh-official/acme.sh/wiki/DNS-alias-mode), which OPNsense's settings page links to
- [OPNsense: Unbound DNS](https://docs.opnsense.org/manual/unbound.html)
- [OPNsense and Let's Encrypt with the ACME plugin](https://blog.botum.ca/opnsense-lets-encrypt-acme-certificates/), the guide I followed
