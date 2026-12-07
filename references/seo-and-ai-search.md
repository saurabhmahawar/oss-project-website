# SEO and AI search

`scripts/check-seo.py` covers the mechanical checks. This guide covers the decisions behind them.

## Every indexable page

- **Title:** unique, 30–60 characters, `Page topic | Project`. Longer titles get cut off in results.
  - Give items that share names a distinguishing part; for example, events get their date appended.
- **Meta description:** 70–160 characters, written for people. Say what the page gives them.
- **Canonical URL;** `og:title`, `og:description`, `og:image` (1200×630) and `twitter:card`.
- **Exactly one `h1`;** headings in order; descriptive link text (not "click here").
- **`alt` on every image** (empty for decoration).
- **Robots:** `noindex` for 404s, search results (if any), thin and utility pages.

`check-seo.py` uses these same limits.

## Structured data (JSON-LD) map

Emit it from the same data the page shows, never from separate copy. Never invent values to qualify for a rich result (ground rule 1: no made-up ratings or reviews).

| Where | Types | Key properties |
|---|---|---|
| Home page (once; other pages reference it by `@id`) | `WebSite` + `Organization` | `name`, `url`, `logo`, `sameAs` (GitHub, social) |
| Every page | `BreadcrumbList` | `ListItem`s with `position`, `name`, `item` |
| Home / overview | `SoftwareSourceCode` | `name`, `description`, `codeRepository`, `programmingLanguage`, `license`, `version` (from the release setting) |
| Home / overview (optional) | `SoftwareApplication` | `name`, `applicationCategory`, `operatingSystem`, `softwareVersion`. Google's software rich result also needs `offers` and `aggregateRating` or `review`, which open-source projects rarely have, so expect no rich result and never invent them |
| Blog post | `BlogPosting` | `headline`, `author` (`Person`, every author), `datePublished`, `dateModified`, `image`, `publisher` |
| Event | `Event` | `startDate` and `endDate` with UTC offset, `eventAttendanceMode` (Online, Offline or Mixed), `eventStatus`, `location` (`Place` or `VirtualLocation`), `organizer`, `url`, `image` |
| Tutorial listing | `CollectionPage` + `ItemList` of `LearningResource` | each `ListItem` with `position` and an `item` carrying `educationalLevel` (Beginner / Intermediate / Advanced), `learningResourceType`, `url` |
| Listings (adopters, ecosystem, members) | `CollectionPage` + `ItemList` | `ListItem`s with `position`, and items with `name`, `url`, `description` |
| Embedded video | `VideoObject` | `name`, `description`, `thumbnailUrl`, `uploadDate`, `embedUrl` |
| FAQ sections | `FAQPage` | Since August 2023, Google shows FAQ rich results only for well-known government and health sites. The markup still describes the page for other readers |

Google no longer shows HowTo rich results either, so don't add `HowTo` markup for its sake.

`check-seo.py` only checks that JSON-LD is present and parses. Validate its meaning with the Schema.org validator and Google's Rich Results Test, after every template change.

## Sitemaps, redirects and thin pages

- **Sitemap:** only canonical, indexable URLs that answer 200 directly. `check-seo.py --sitemap` flags any that redirect, error or are `noindex`. Exclude thin entries.
- **Redirects:** 301 every old URL that moved permanently, straight to its final address (no chains). `check-links.py` reports internal links that still go through a redirect. For thin entries, see the 301-versus-302 rule in [WordPress theme](wordpress-theme.md#thin-entries).
- **Thin pages:** a page with no content of its own (a listing item that only links out) forwards to that link, and stays out of the sitemap.
- **After launch** (the owner's task): register in Google Search Console and Bing Webmaster Tools, and submit the sitemap.

## AI search ("generative engine optimisation")

AI assistants answer from pages they can read and trust. Make the project easy to quote correctly:

- **Define it plainly,** in the first paragraph of the home and overview pages: "*X* is an open-source *category* that *does what*, for *whom*." Use the same name and spelling everywhere.
- **State facts with sources,** close to the claim: releases, adopters, benchmarks with conditions.
- **Answer real questions** in an FAQ (install, compatibility, licence, governance, how it compares), in plain sentences.
- **Render content on the server.** Text that appears only after JavaScript runs may never be read.
- **`llms.txt`:** an emerging convention (see llmstxt.org), not a standard. It's a short Markdown file at the site root with a summary and the key links ([template](../templates/llms.txt)). Make its text editable.
- **`robots.txt` and AI crawlers:** training crawlers and search or answer crawlers are separate user agents, and some vendors use control tokens rather than crawlers. Decide per vendor with the owner, and check each vendor's current documentation, because the names change. Never block the crawlers of AI search features you want to appear in.
- **Topic coverage:** list the topics people search for around the project, and run `check-topics.py`. Close the gaps that matter with real content; never stuff keywords.

## Gate

- `check-seo.py` passes on every page and every sitemap URL, with no duplicate titles.
- The JSON-LD validates in the Schema.org validator.
- The topic gaps are known and decided.
