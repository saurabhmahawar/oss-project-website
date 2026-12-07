# PROJECT website: theme handover

This folder replaces the current PROJECT website design with the new theme. Editors change everything in wp-admin:
pages, posts, CONTENT TYPES, menus and settings. No code changes are needed for content.

## What's in this folder

| File | What it is | Where it goes |
|---|---|---|
| `THEME-x.y.z.zip` | The WordPress theme | Install on the WordPress site |
| `setup-tools.zip` | A one-time setup script and the page designs | Upload outside the web root, run with WP-CLI, then delete |
| `static-design.zip` | The static HTML design the theme was built from | **Reference only. Do not upload to the server** |

## Requirements

- WordPress X.Y or newer (tested on X.Y), PHP X.Y or newer (tested on X.Y)
- Fonts are served from the theme (no third-party font requests). No plugins are required; if an SEO plugin is active,
  the theme hands search tags over to it.
- WP-CLI over SSH, for the setup step

## Deployment, on a staging copy first

1. Back up production.
2. Create a staging copy of production, and work there.
3. Install the theme: Appearance → Themes → Add New → Upload Theme → Activate.
4. Run the setup: `wp eval-file _setup/setup-site.php` (without WP-CLI: FALLBACK STEPS). It's safe to re-run, and it never overwrites pages that already have content.
   - Note: an existing menu with one of these names is reused as it is, so rename old menus first: MENU NAMES.
5. Load the new page designs, on staging only: `wp eval-file _setup/load-content.php PAGE SLUGS… force`.
   The old content stays in each page's Revisions.
6. Check Settings → Reading (front page and posts page) and Appearance → Menus (locations).
7. Settings → THEME SETTINGS: release version and date, community links, newsletter form IDs.
8. CONTENT MIGRATION NOTES (categories, covers, content types, required fields).
9. Clear all caches, then go through the review checklist below.
10. Delete the setup folder from the server.
11. When staging is approved, push to production and clear caches again.

## Rollback

If the launch has to be undone: restore the backup point taken in step 1, then clear all caches. Switching back to the
old theme alone does not undo the new pages, menus, Reading settings or redirects. Before the setup step, the active theme,
Reading settings (front page, posts page) and menu locations were: RECORD THEM HERE.

## Do not

- Upload the static design to the server.
- Run the setup or `force` directly on production before staging is approved.
- Leave the setup folder on the server.

## Still to do before going live (owned by the site team)

- Content migration: LIST
- Redirects: LIST (or attach the redirect map)
- After launch: register the site in Google Search Console and Bing Webmaster Tools, and submit the sitemap.

## Review checklist (staging)

- Every header and footer page opens and looks right on a phone and a laptop.
- Create, edit and publish one of each content type; each appears where expected.
- `/robots.txt`, `/llms.txt` and the sitemap load; a wrong address shows the 404 page.

## Where editors change things

| What | Where |
|---|---|
| Release version, community links, header button, footer, newsletter, AI summary | Settings → THEME SETTINGS |
| Page sections (text, lists, logos, numbers, FAQ) | Pages → (page) → click a section → sidebar |
| Posts, authors, categories (and their cover pictures) | Posts |
| CONTENT TYPES | Their menus |
| Menus and footer links | Appearance → Menus |
| Search title and description of any page or post | Its "Search appearance" panel |
