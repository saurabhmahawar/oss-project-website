# Phase 5 (alternative): a static-site generator

Many open-source projects publish with a static-site generator (Hugo, Docusaurus, Jekyll, Astro, MkDocs and others), with content changed through pull requests. Some foundations require it, for example hosting on their own infrastructure. Everything in this skill applies; only the "where content lives" part changes.

## Mapping the WordPress concepts

| WordPress (see [WordPress theme](wordpress-theme.md)) | Static-site generator |
|---|---|
| Design blocks with sidebar fields | Templates / partials / components, fed by front matter or data files (`data/*.yaml`, `*.json`) |
| Pages composed of sections in the editor | A page's front matter listing its sections and their content, or one data file per page |
| Custom types (events, tutorials, adopters, ecosystem) | Content collections: one Markdown or data file per item, with a schema (required fields, allowed values) |
| Settings screen (release version, links, newsletter IDs) | One `site` data file or config section, read by every template. Commands use `{version}` from it |
| Required fields on publish | Schema validation in the build or CI: the pull request fails with a clear message |
| Roles | Repository permissions, a `CODEOWNERS` file and branch protection; content reviewers vs template maintainers |
| Staging | Preview deployments per pull request |
| Redirects | The host's redirect file or config (for example `_redirects`, `.htaccess` or the server config), or generated redirect pages with a `canonical` and `noindex` where the host has no rules |
| Sitemap, robots, `llms.txt` | Built by the generator or a plugin, from the same data |

## Rules that change

- **"Editors never need code"** becomes "**content changes never touch templates**". A maintainer edits Markdown or data files only, and CONTRIBUTING explains which file holds what (the same table as "Where editors change things").
- **Parity:** templates render the static design's markup. `compare-pages.mjs` compares the design with a local build or preview URL.
- **Standard covers:** generate them at build time (an image library in the build) from the item's category or type and title, or ship one image per category and type. An item's own image always wins.
- **Forms and newsletter:** post to the provider's API from the browser. There's no server, so keep keys public-safe (provider form IDs, never secret keys).
- **CI runs the tools** on every pull request: build, serve, run `check-screens`, `check-seo`, `check-links` and `compare-pages` on the changed templates, and fail the pull request on problems.

## Handover

Instead of zips, hand over:

- the repository, with a README for maintainers (how to add a post, an event, a tutorial, a release);
- the CI workflow;
- the deploy configuration, and the rollback path (redeploy the previous build).

Keep `HANDOVER.md` for the launch steps and the review checklist.
