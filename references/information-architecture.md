# Phase 2: Structure

## Audiences

An open-source project's site serves, roughly in order of traffic:

1. **Evaluators.** Is this the right tool? They want a one-line definition, proof (adopters, benchmarks) and a quick start.
2. **Users and operators.** They want downloads, release notes, docs, tutorials and integrations.
3. **Contributors.** They want to know how to start, where people talk, meetings and governance.
4. **Companies and members.** They want who backs it, how to join, and the governing board.
5. **Press and partners.** They want the overview, logos and contacts.

Every page should serve one primary audience and offer one primary next step.

## Core pages and what each must answer

| Page | Must answer | Notes |
|---|---|---|
| **Home** | What it is (one sentence), who uses it, why it's different, how to start, where the community is | One primary CTA ("Get started"); a secondary "Read the docs" |
| **Overview** ("What is X") | The definition, how it works, when to use it and when not to, FAQ | The page AI answers quote: define the project plainly |
| **Getting started / downloads** | Install paths (binary, package, container), copyable commands, requirements | All commands derive from the release-version setting. Link checksums, signatures and signing keys (`KEYS`) for every artifact, plus release notes |
| **Blog** | News, releases, deep dives, user stories | A fixed set of ~8–12 categories; multiple authors; standard covers |
| **Events** | Upcoming (with Add to calendar) and past (with recordings and slides) | Typed (community call, workshop, meetup, conference, talk); admin-created only |
| **Tutorials** | Learning paths | Each card opens one link (video, repo or article); filter by level (Beginner / Intermediate / Advanced) and format |
| **Use cases / adopters** | Who runs it, at what scale, with which story | Logos plus a short description plus the story link; ordered by an explicit position |
| **Ecosystem / integrations** | Clients, connectors, tools, services | ~5 stable categories; "maintained by" on every card |
| **Community / contribute** | Chat, GitHub, meetings, how to make a first contribution, code of conduct | Real links and meeting times, not promises |
| **Foundation / governance / members** | Who governs, the members, how to join | Member logos from the foundation's official list |
| **Security** | How to report a vulnerability, supported versions, advisories | Links to `SECURITY.md` and the advisory feed; never a public issue form for reports |
| **Brand and legal** | Privacy, trademark and brand-usage rules, logo downloads, code of conduct | Usually links to the foundation's pages; trademark notices where the foundation requires them |
| **404** | "This page doesn't exist", plus the top destinations | Not in menus; served for every unknown URL |

Not every project needs every page. Merge or drop pages before designing them, not after.

## Content model

- **Pages** are one-off layouts made of design sections.
- **Custom content types** are repeatable items listed somewhere, each with fields. For example:
  - an *event*: date, end, start time, time zone, type, place, link, registration, recording, slides;
  - a *tutorial*: link, link text, level, format;
  - an *adopter*: logo, description, story link, position;
  - an *ecosystem item*: category, maintained by, links.
- Decide **per type** whether an item gets its own page:
  - Only when it has real content of its own. Events with descriptions get one; tutorials whose content lives elsewhere don't.
  - Items without a page link out, and their old URLs forward to that link.

### Taxonomies (categories, types, levels)

A good taxonomy has these properties:

- **Few:** 3–12 terms. More turns filters into noise.
- **Stable:** it still fits next year's content. Prefer *levels* or *formats* to topic lists that churn.
- **Mutually exclusive enough** that an editor can pick one without thinking.
- **Owner-approved:** names are a public, owner-level decision. Propose them with reasons.

## Navigation and URLs

- **Header:** at most 6 items plus one CTA button. Use dropdown groups (Product, Resources, Community, Foundation) when needed.
- **Footer:** the same groups, plus legal, social and the newsletter.
- **Keep existing URLs** wherever the page survives; redirect everything else (301).
- **New URLs** are short, lowercase and hyphenated, with no dates.

## Gate

The owner approves the sitemap, each page's purpose, the content types and their fields, and every taxonomy's names.
