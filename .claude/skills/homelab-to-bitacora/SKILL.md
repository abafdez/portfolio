---
name: homelab-to-bitacora
description: Turn homelab work (OPNsense, Proxmox, the NAS, ZFS, Tailscale, services) into Bitácora/Devlog entries, from the HomeLab notes in the Obsidian vault, with personal and security details removed. Use when Alfonso asks to write up, log or blog homelab work, or to move the homelab drafts from the vault into the repo.
---

# Homelab → Bitácora

The homelab notes in the vault are private. The portfolio repo and the site are **public**. This skill is the step between them: same entry format as `bitacora-entry`, plus a source (the vault) and a cleanup pass.

**Follow the `bitacora-entry` skill** for the folder, file name, frontmatter, sections and the `.es.md` translation. This skill only adds what's different.

## 1. Find the material

- Vault from WSL: `/mnt/d/00 MD Vault/ObsidianAI/`. Read its `CLAUDE.md` before writing there (use the `obsidian-obsidianai` skill).
- Sources: `10 Projects/HomeLab/` (the hub `HomeLab.md` and its log, `HomeLab Decisions.md`, `HomeLab Concepts.md`, and the topic notes the hub links).
- Existing drafts: notes in `10 Projects/Portfolio/Bitácora/` tagged `homelab` and `draft`. If the topic already has one, **start from it** instead of writing a new one.
- Check `content/bitacora/` for an entry on the same topic first.

## 2. Write the entry

- **One topic per entry** (a pool, a set of firewall rules, a service), like the other entries.
- **Date = the day the work was done** (from the note's log), not today. This replaces `bitacora-entry`'s "today's date".
- No `phase` (homelab work isn't on the learning path). Tags: `homelab` plus 1–3 topic tags (`opnsense`, `zfs`, `proxmox`, `networking`…), lowercase kebab-case.
- "What I learned" is the part worth reading: the concept behind the change, why the shortcut would have been wrong, what the alternatives were (`HomeLab Decisions.md` has them).
- Only what the notes show actually happened. If a result isn't in the notes, ask; don't fill it in.

## 3. Clean it up before saving

Go through the text, the code blocks and every image. **Leave out:**

- **Secrets:** passwords, hashes, keys, tokens, PPPoE username, Tailscale auth keys or tailnet name, certificate private keys. A `config.xml` or any export only goes in redacted (the `sed` from the "Two holes" draft blanks password/secret/token/key/prv tags).
- **People:** names and usernames of family members or anyone else. Write "my parents", "my brother", "one dataset per person".
- **Identifiers:** the WAN/public IP, Alfonso's own domain and subdomains, hostnames that contain names, MAC addresses, serial numbers, ISP account details, where the house is.
- **Addresses in examples:** use documentation ranges, not the real plan: `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` (RFC 5737), `2001:db8::/32` (RFC 3849), `example.com` (RFC 2606). Generic private ranges in a concept explanation are fine; the real per-VLAN map is not.
- **Open holes:** never publish a weakness that isn't fixed yet. If the note's "Next" still says the fix is pending, hold that part (or the whole entry) and tell Alfonso.

Then check mechanically, and fix anything it finds:

```sh
grep -nEi '([0-9]{1,3}\.){3}[0-9]{1,3}|([0-9a-f]{2}:){5}[0-9a-f]{2}|password|passwd|secret|token|apikey|private key|tskey' content/bitacora/<slug>/*
```

The family's names and the domain aren't in this skill on purpose (the repo is public): get them from the vault notes and grep for them too.

In the reply (not in the file), list what was removed or changed, so Alfonso can check it.

## 4. Copies and lists

- **Vault copy:** if a vault draft existed, propose turning it into a copy, like the other entries: first line `YYYY-MM-DD · Copy of \`content/bitacora/<slug>/<slug>.md\` in the portfolio repo.`, `status: done`, drop the `draft`tag,`updated:`today. That rewrites an existing note, so **ask first** (vault rule). If there was no draft, create the copy in`10 Projects/Portfolio/Bitácora/` (English only).
- Add the entry to the lists in `10 Projects/Portfolio/Portfolio.md` (Homelab series) and `10 Projects/HomeLab/HomeLab.md` (Bitácora section), or move it out of "drafts, not in the repo yet".
- Repo: commit locally on a branch made from local `main`; Alfonso pushes.
