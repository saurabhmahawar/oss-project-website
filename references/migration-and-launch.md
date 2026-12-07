# Phases 6 and 8: Migration, handover and launch

## Migration

For a static-site generator, the same steps apply with files and pull requests instead of wp-admin; see [static-site generators](static-site-generators.md).

1. **Work from the inventory:** every row's outcome (groups A–E, see [discovery](discovery.md)) becomes an action.
2. **Content types:** map old fields onto the new ones (events: date, time, zone, type, place, links). Keep slugs, so URLs survive.
3. **Replaced pages:** load the new design sections. Old content stays in Revisions.
4. **Page-builder pages you keep:** convert them to design blocks or core blocks, then compare with the old rendering.
5. **Redirect map:** a CSV of `from,to,code` with one row per moved or retired URL, straight to the final address. Use 301 for permanent moves, and 302 only where the target will change (see the thin-entry rule in [WordPress theme](wordpress-theme.md#thin-entries)). Apply it at the host's redirect rules (fastest), or with a redirect plugin.
6. **Blog:** move posts into the new categories (Bulk Edit), retire the old categories, then generate the standard covers for posts without images.
7. **Check:** `check-links.py` on staging, plus a spot-check of the old URLs from the redirect map.

## The handover package

| File | Contents | Where it goes |
|---|---|---|
| `theme-x.y.z.zip` | The theme folder | Installed on the CMS |
| `setup-tools.zip` | The setup script, content loader, and section content | Uploaded **outside the web root**, run with WP-CLI, then **deleted** |
| `static-design.zip` | The static HTML design | **Reference only. Never upload it to the server** (it would sit beside the CMS and clash with it) |
| `HANDOVER.md` | Steps, the review checklist, where editors change things, open items | Read first ([template](../templates/HANDOVER.md)) |

Before sending, verify the package (gate 11): unzip it, compare it with the source, and check for stray files and secrets.

## Launch, staging first

1. **Back up** production.
2. **Copy production to staging,** and do everything there.
3. Install and activate the theme. This flushes the rewrite rules.
4. Record the rollback information (the active theme, Reading settings and menu locations). Then run the setup script and load the new page designs (`force`, staging only). Without WP-CLI, use the setup script's admin-page fallback ([WordPress theme](wordpress-theme.md#setup-script-wp-cli)).
5. Check Settings → Reading (front page and posts page) and Appearance → Menus (locations).
6. Fill in the site-wide settings: release, links, newsletter IDs.
7. Migrate the content and apply the redirects.
8. **Clear all caches,** then run the review checklist and the quality gates on staging.
9. Delete the setup folder from the server.
10. When staging is approved: push it to production, clear the caches again, and spot-check.

**Rollback:** restore the backup point from step 1. That's the fastest and safest route, and it covers content too. Switching back to the old theme alone doesn't undo the new pages, menus, Reading settings or redirects. With a static-site generator, redeploy the previous build and revert the redirect file.

## Why managed hosting still matters

The CMS lets editors change *content*. The host runs everything underneath it: PHP and the database, backups, staging copies, the CDN and caching, TLS certificates, security updates and redirect rules. "Everything is editable in wp-admin" and "we need a host" are both true.

## After launch

- One real newsletter signup on production.
- Search Console and Bing: verify the site, submit the sitemap, and watch the coverage and 404 reports for a few weeks.
- Fix the 404s that have traffic with redirects.
- Field Core Web Vitals after about 28 days, if the site has enough traffic to appear in the Chrome UX Report (low-traffic pages may never get field data; use the lab runs then).
- A short walkthrough for content editors, using the "Where editors change things" table.
