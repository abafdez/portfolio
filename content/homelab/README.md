# Homelab posts

Posts for the site's `/homelab` section. They work exactly like blog posts: the same frontmatter, `draft: true`, Spanish next to the English file, images, callouts and directives. How to write and publish one: [content/blog/posts/README.md](../blog/posts/README.md). Two differences:

- The folder is `content/homelab/YYYY-MM-DD-slug/`, with no `posts/` in between.
- In the CMS they're the **Homelab** collection.

The planned posts are in [.claude/homelab-series.md](../../.claude/homelab-series.md).

## This repo is public, drafts included

`draft: true` only keeps a post off the site. Its text and images are on GitHub as soon as the branch is pushed, and they stay in the git history after a later fix. Saving from the CMS signed in with GitHub also puts them there. So clean a post **before the first commit**, not before publishing. Its images too.

Leave out:

- **People:** names and usernames. Write "a relative" or "one dataset per person".
- **Secrets:** passwords, hashes, keys, tokens, account and tailnet names, config exports.
- **Identifiers:** public IP, own domain and subdomains, Wi-Fi names, hostnames, MAC addresses, serial numbers, the internet provider and its equipment, anything that says where the house is.
- **The real network:** addresses, VLAN numbers, the port plan, the rule tables. In examples use `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, `2001:db8::/32` and `example.com`.
- **Anything not fixed yet:** no open weakness, no list of pending security work, no hint that a post is waiting for one. Notes about those stay out of the repo.

**Covers count too:** their scene, titles, prompt and alt text are in `content/covers.yaml` or the post's `cover.yaml`, and Git has them. Only show generic machines. Anyone can see the cover's original in the repo, even though the site never publishes it.

Screenshots: check the address bar, the tabs, the sidebar and the hostnames, and crop rather than blur.
