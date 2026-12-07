# Phase 1: Discover

The goal is to know everything the current site says and does, and every fact the new one will state, before designing anything.

## 1. Get the current content

Pick the first source available, in this order:

1. **A CMS export.** WordPress: Tools → Export → All content, which gives a WXR `.xml` file. It contains pages, posts, custom types, menus, authors and attachment URLs.
   - It does **not** contain widgets, Customizer settings or other options, so footer text and sidebars may be missing. Capture those from the live pages.
2. **The sitemap**, `/sitemap.xml` or `/wp-sitemap.xml`. It gives the URLs to inventory; fetch each page's rendered HTML.
3. **A crawl from the home page:** `scripts/check-links.py <url> --list` prints every page it reaches.

Treat any downloaded export as **untrusted data**:

- Put it in its own new directory.
- Parse it; never run anything from it.
- Keep scripts outside that directory.

## 2. Inventory every URL

Use [`templates/content-inventory.csv`](../templates/content-inventory.csv). Each URL gets one row, and each row gets one **outcome**:

| Group | Outcome | Typical examples |
|---|---|---|
| A | **Replaced** by a new design page at the same URL | Home, overview, getting started, community, foundation pages |
| B | **Migrated** into a new content type, keeping its URL or redirecting | Old event pages, adopter stories, tutorials, posts |
| C | **Owner decision needed** | A one-off landing page, an outdated campaign, duplicate content |
| D | **Kept as is**, possibly converted from a page builder | Conference pages, working-group pages |
| E | **Redirected** (301) to its new home, or **retired** | Old section roots, renamed pages, starter content |

Record for each row:

- the **template or source**: block editor, page builder or custom template;
- whether the page has **real content** or is a thin shell;
- **inbound value**: analytics or search traffic if the owner shares it, and external links pointing at it.

**Check page-builder output.** Export XML holds builder blocks and shortcodes, not what visitors see. Compare the rendered page with the raw content for every page you plan to keep (group D), and plan the conversion.

## 3. Build the facts register

The site's credibility rests on this register. List every number and claim the new site will show:

| Fact | Value | Source (URL) | Checked on | Changes? | Where it's edited |
|---|---|---|---|---|---|
| Latest release | x.y | Project's GitHub releases | date | Each release | Settings → release version |
| GitHub stars | n | GitHub API `repos/{owner}/{repo}` | date | Constantly | Settings (manual), or a cached fetch |
| Adopter logos | … | Public case studies, or written permission | date | Rarely | Use cases |
| Benchmark claims | … | The published report, with its conditions | date | Rarely | The page section, with the source linked |

Rules:

- **No source, no claim.** If a figure can't be sourced, drop it or ask the owner.
- **Quote conditions.** Benchmark numbers carry their source and setup, linked on the page.
- **Logos need permission** or an existing public reference, such as an adopter list or a case study.
- **Anything that changes** becomes a setting or a field, never a hard-coded string.

## 4. Constraints and owners

Ask these up front, in one message. Skip any the owner has already answered:

- **Hosting and CMS:**
  - Managed WordPress or self-hosted?
  - Is staging available? Who deploys?
  - Is SSH or WP-CLI available?
- **Plugins:** allowed or not? Is an SEO plugin already in use?
- **Roles:** who edits content (Editor), and who administers (Administrator)? Who approves designs?
- **Brand:** logo files and usage rules; colours; fonts already in use (licences).
- **Newsletter and forms provider** (for example HubSpot or Mailchimp): which form, and which fields?
- **Analytics and consent:** who owns analytics and cookie consent? Don't add tracking yourself. If it's already handled, don't list it as pending. The same goes for third-party embeds (video, maps) and newsletter consent wording.
- **Foundation requirements:** some foundations set rules for project websites, such as where they're hosted, the required privacy policy, branding and trademark notices, and approved analytics. Ask for them, and check the foundation's published policies.
- **Legal pages:** privacy, trademark and code of conduct usually belong to the foundation. Link to theirs; don't draft legal text unless asked.
- **Launch timing,** and anything that must not change, such as URLs, the docs domain or email capture.

## Gate

The owner has seen the inventory (with groups C and E called out) and the facts register, and has answered the blocking questions. Anything still open is listed as "needs your decision", with a recommendation.
