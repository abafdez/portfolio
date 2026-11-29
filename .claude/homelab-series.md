# Homelab series

The posts planned for `/homelab`, in reading order. Each one stands on its own. They go in `content/homelab/`; read its README first (**this repo is public, drafts included**). Add only what's safe to publish today: no real addresses, names or domains, and nothing about pending work.

"Notes" says what's needed before writing. A post's date is the day the work was done.

## Network

| #   | Post                                              | What the reader leaves with                                                                                                                               | Work date  | Notes |
| --- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ----- |
| 1   | Moving routing to OPNsense                        | One box routes, the old router becomes a VLAN switch and access point. Why ZFS after a corrupted install, and why to check the firewall's own state first | 2026-11-22 | Ready |
| 2   | What doesn't belong on a firewall                 | The firewall stays boring: what runs on it, what moves to a server, and why                                                                               | 2026-11-23 | Ready |
| 3   | A wildcard certificate with nothing exposed       | DNS-01 against HTTP-01, an API token limited to one zone, internal names without public records                                                           | 2026-11-23 | Ready |
| 4   | Choosing three CrowdSec blocklists                | Cover different kinds of threat instead of stacking similar lists, then check the blocking end to end                                                     | 2026-11-25 | Ready |
| 5   | Debugging firewall rules: what the list won't say | Source port against destination port, a timeout against a refusal, saved against applied, an address without its mask                                     | 2026-11-25 | Ready |

## NAS

| #   | Post                                          | What the reader leaves with                                                                               | Work date  | Notes                               |
| --- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------- |
| 6   | An OS for the NAS, and a copy of the old one  | Four options compared, the watchdog, and an exact disk image over SSH that stays small                    | 2026-11-23 | Ready                               |
| 7   | A ZFS pool for a family NAS                   | Pool, vdev and dataset; a dataset where the rules differ; quota against reservation; RAIDZ isn't a backup | 2026-11-24 | Ready                               |
| 8   | A file server in an unprivileged container    | ID mapping, one bind mount per dataset, and the default Samba share that broke writes                     | 2026-11-24 | Confirm the final share permissions |
| 9   | ZFS snapshots as Previous Versions in Windows | A snapshot policy per kind of data, and matching Samba's settings to the snapshot names                   | 2026-11-25 | Confirm it from Windows             |

## Server and backups

| #   | Post                                        | What the reader leaves with                                                                                         | Work date  | Notes                                     |
| --- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------------- |
| 10  | Proxmox on a mini PC: why not ZFS this time | RAM against checksums on a small box, and finding which network port is the fast one by its driver                  | 2026-11-25 | Ready                                     |
| 11  | One backup server for two Proxmox hosts     | A namespace and a limited user per host, pruning against garbage collection, and what a same-box backup can't cover | 2026-11-26 | Ready                                     |
| 12  | More containers than cores                  | Limits aren't reservations: too much CPU slows everything down, too much RAM kills processes                        | 2026-11-26 | Ready                                     |
| 13  | Deciding where each service lives           | Placement rules: near the data, away from the box it watches, and never backups on the box they back up             | 2026-11-24 | Rewrite: the plan has changed since notes |

Start with 6: it has the clearest story and needs the least cleaning. Then 7, 8 and 9 follow from it.
