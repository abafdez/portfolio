# Homelab series

The posts planned for `/homelab`, in reading order. Each one stands on its own. They go in `content/homelab/`; read its README first (**this repo is public, drafts included**). Add only what's safe to publish today: no real addresses, names or domains, and nothing about pending work.

**All 13 were written on 2026-11-29** (English and Spanish, `draft: true`; their cover scenes were written on 2026-12-01); each can be published on its own. A post's date is the day the work was done.

## Network

| #   | Post                                              | What the reader leaves with                                                                                                                               | Work date  | Notes   |
| --- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------- |
| 1   | Moving routing to OPNsense                        | One box routes, the old router becomes a VLAN switch and access point. Why ZFS after a corrupted install, and why to check the firewall's own state first | 2026-11-22 | Drafted |
| 2   | What doesn't belong on a firewall                 | The firewall stays boring: what runs on it, what moves to a server, and why                                                                               | 2026-11-23 | Drafted |
| 3   | A wildcard certificate with nothing exposed       | DNS-01 against HTTP-01, and a wildcard for one branch (`*.home`) so a stolen key can't cover the whole domain                                             | 2026-11-23 | Drafted |
| 4   | Choosing three CrowdSec blocklists                | Cover different kinds of threat instead of stacking similar lists, then check the blocking end to end                                                     | 2026-11-25 | Drafted |
| 5   | Debugging firewall rules: what the list won't say | Source port against destination port, a timeout against a refusal, saved against applied, an address without its mask                                     | 2026-11-25 | Drafted |

## NAS

| #   | Post                                          | What the reader leaves with                                                                               | Work date  | Notes   |
| --- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---------- | ------- |
| 6   | An OS for the NAS, and a copy of the old one  | Four options compared, the watchdog, and an exact disk image over SSH that stays small                    | 2026-11-23 | Drafted |
| 7   | A ZFS pool for a family NAS                   | Pool, vdev and dataset; a dataset where the rules differ; quota against reservation; RAIDZ isn't a backup | 2026-11-24 | Drafted |
| 8   | A file server in an unprivileged container    | ID mapping, one bind mount per dataset, and the default Samba share that broke writes                     | 2026-11-24 | Drafted |
| 9   | ZFS snapshots as Previous Versions in Windows | A snapshot policy per kind of data, and matching Samba's settings to the snapshot names                   | 2026-11-25 | Drafted |

## Server and backups

| #   | Post                                        | What the reader leaves with                                                                                             | Work date  | Notes   |
| --- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------- | ------- |
| 10  | Proxmox on a mini PC: why not ZFS this time | Not paying for ZFS's guarantees twice when PBS already covers recovery, and checking which network port is the fast one | 2026-11-25 | Drafted |
| 11  | One backup server for two Proxmox hosts     | A namespace and a limited user per host, pruning against garbage collection, and what a same-box backup can't cover     | 2026-11-26 | Drafted |
| 12  | More containers than cores                  | Limits aren't reservations: too much CPU slows everything down, too much RAM kills processes                            | 2026-11-26 | Drafted |
| 13  | Deciding where each service lives           | Placement rules: near the data, away from the box it watches, and never backups on the box they back up                 | 2026-11-24 | Drafted |
