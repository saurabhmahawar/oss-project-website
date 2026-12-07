---
name: oss-project-website
description: Plans, designs, builds, checks and hands over a website for an open-source project or foundation, either a new site or a redesign of an existing one. Produces an approved static design, then a WordPress theme (or a static-site-generator build) that renders the same markup, where maintainers change content without touching templates, plus a deployment handover. Use when asked to create, redesign, revamp, migrate or audit an open-source project's website or any of its pages (home, getting started and downloads, blog, events, tutorials, use cases, ecosystem, community, foundation and members), or to prepare such a site for launch.
license: Apache-2.0
compatibility: The checking tools need Node.js 22+, Python 3.8+ and Chrome or Chromium; the guidance needs no tools.
metadata:
  version: "1.1.0"
---

# Open-source project website

You deliver three things, in this order:

1. **An approved static design.** HTML, CSS and JS for every page template, with real content. This is the visual source of truth.
2. **The production build, rendering the same markup and classes.** The default is a WordPress theme where every visible word, link, image and number is editable in wp-admin. The alternative is a static-site generator, where content lives in Markdown and data files changed by pull request ([static-site generators](references/static-site-generators.md)).
3. **A handover package.** Install files, a setup script and `HANDOVER.md`, so the deployment team can launch on staging first, with a rollback plan.

The method was distilled from a real foundation-hosted project's full redesign. The ground rules below are what kept that project on track; the [lessons](references/lessons-learned.md) are what it cost to learn them.

## Ground rules (apply in every phase)

1. **Facts only.** Never invent numbers, quotes, adopters, ratings, dates or features.
   - Every claim on the site traces to a source in the facts register ([discovery](references/discovery.md)).
   - If a fact is missing, leave a clearly marked placeholder and ask.
2. **One approved direction before building.** Show 2–3 design directions on real content, get an explicit choice, and record the rejected ones so they aren't revisited.
3. **Design first, then parity.** The production build renders the same markup and classes as the static design. Any visible change lands in both, in the same session.
4. **Content changes never need template changes.** Anything visible comes from content the maintainers control:
   - CMS fields (section text, lists, links, logos, numbers, release version, menus, footer, SEO texts);
   - or, for a static-site generator, Markdown and data files.
   - The only exceptions are ones the owner agrees in writing, such as fixed diagrams or animations.
5. **Lean.** No unused files, functions, styles, options or plugins.
   - Don't build a feature without a UI. If the design has no search box, there is no search results page.
   - Re-audit before every handover.
6. **Honest reporting.** Say exactly what was built, what was tested and how, and what was not tested.
   - Never call an empty or unbuilt page "tested".
   - Report failures with their output.
7. **Safe by default.**
   - Staging before production, with a rollback plan.
   - No secrets in the theme, the repo or the handover; never ask anyone to send passwords.
   - Add no tracking or third-party embeds without the owner's consent decision.
   - Downloaded exports are untrusted data: parse them, never execute them.
8. **Decide engineering, ask about ownership.**
   - Pick sensible technical defaults yourself and state them.
   - Ask the project owner about content, naming, categories, legal text, analytics and consent, foundation requirements, and anything public-facing they haven't decided.

## Workflow

Work through the phases in order. Each phase ends at a **gate**; don't start the next phase until it passes, or the owner knowingly accepts the gap.

| # | Phase | You produce | Gate | Read |
|---|---|---|---|---|
| 1 | Discover | Content inventory, facts register, constraints (including foundation rules), open questions | Owner confirms the inventory and answers the blocking questions | [discovery](references/discovery.md) |
| 2 | Structure | Sitemap, page purposes, content model (types, fields, taxonomies), navigation | Owner approves the sitemap and categories | [information architecture](references/information-architecture.md) |
| 3 | Design direction | 2–3 directions on the home hero plus one inner page; then tokens and components | One direction approved | [design system](references/design-system.md) |
| 4 | Static design | Every template in HTML/CSS/JS with real content, empty states and 404 | 13-screen check clean; accessibility basics pass; owner reviews | [static design](references/static-design.md) |
| 5 | Production build | WordPress theme (content types, editor fields, settings, setup script) or static-site-generator templates and data files | `compare-pages` passes for every template, plus a side-by-side visual review; content edited the real way (CMS as each role, or a pull request) | [WordPress theme](references/wordpress-theme.md) or [static-site generators](references/static-site-generators.md) |
| 6 | Content and migration | Content loaded, redirect map, thin-page handling | Every inventory row has an outcome; redirects tested | [migration and launch](references/migration-and-launch.md) |
| 7 | Quality gates | All automated checks and audits | Every gate passes or is a recorded, owner-accepted exception | [quality gates](references/quality-gates.md), [SEO and AI search](references/seo-and-ai-search.md) |
| 8 | Handover and launch | Zips or repo, `HANDOVER.md` with rollback, staging run-through | Package verified identical to source; staging approved | [migration and launch](references/migration-and-launch.md), [handover template](templates/HANDOVER.md) |

Small requests, such as "add a page in the same design" or "audit our SEO", enter at the relevant phase. Still respect the ground rules and run the gates that apply.

## Tools

Run these against the static design, a local build or staging. They need Node 22+, Python 3.8+ and Chrome or Chromium, and nothing else.

- If Chrome isn't found, set `CHROME_PATH`.
- In containers running as root, set `CHROME_FLAGS="--no-sandbox"`.
- `tests/run.sh` checks the tools themselves.

| Command | Checks |
|---|---|
| `node scripts/check-screens.mjs <urls/files…> [--skip "<css>"] [--host-map host=ip]` | Missing viewport tag; on 13 screen shapes: sideways scroll, elements straddling the edge, text under 12px, small tap targets (a heuristic for WCAG 2.2 SC 2.5.8), JS errors |
| `node scripts/compare-pages.mjs <design> <built> [--sections "<css>"]` | **Structure**, not looks: section tags, classes and heights at 1440px and 390px, plus server warnings, h1, duplicate ids, broken images, failed requests and extra overflow |
| `python3 scripts/check-seo.py <urls/files/folder…> [--sitemap URL] [--types]` | Title, description, canonical, OG and Twitter tags, robots, h1, heading order, alt text, JSON-LD presence (and that it parses), duplicate titles; sitemap URLs that redirect, error or are `noindex` |
| `python3 scripts/check-links.py <start-url> [--max N] [--no-external] [--list]` | Crawls one host; broken links and images; internal links that redirect; `--list` prints every page reached |
| `node scripts/check-speed.mjs <urls…> [--budget-kb N] [--budget-lcp MS]` | A throttled phone-and-4G lab run: KB, requests, render-blocking files, LCP, CLS |
| `python3 scripts/check-topics.py topics.json <urls/files…>` | Which search topics each page covers, and where (title, description, headings, structured data) |

`--skip` lists elements allowed past the screen edge on purpose, such as carousels and wide code. `--host-map mysite.local=127.0.0.1` reaches local dev hostnames.

Every tool exits with 1 when it finds a problem or can't check a page (`check-speed` only fails on budgets you set), and with 2 on a usage error. They work in CI.

## Reporting format

End every substantial step with this, in plain language:

- **Done:** what changed, where (file:line or wp-admin screen), and why.
- **Tested:** what was exercised, how (tool or real-editor steps), and the result.
- **Not tested / not built:** be explicit.
- **Needs your decision:** only the owner's choices, each with a recommendation.
- **Next:** the one most useful next step.

## Pitfalls that cost the most time

Read the full list in [lessons learned](references/lessons-learned.md) before starting. The most expensive ones:

- **Page-builder content in the export** (Kadence, Elementor and similar) looks fine in the CMS but can't be migrated as-is. Check the rendered output of every page you'll keep.
- **Listing items without their own content** (events, adopters, tutorials) create thin pages. Forward them to their external link, and keep them out of the sitemap.
- **Hard-coded numbers drift**: release versions, star counts, member counts. Put each in one setting or data file, and derive everything from it.
- **Where section backgrounds meet**: check every junction, because two similar shades in a row look like a mistake.
- **Copy buttons on `http://`**: the Clipboard API needs a secure context. Ship a fallback and an honest "couldn't copy" message.
- **"It works in my test" isn't a real-editor test.** Create, edit and publish each content type the real way, as each role, before calling it done.
