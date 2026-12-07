# Phase 5: The WordPress theme

The default target is a **classic theme with the block editor and server-rendered design blocks**:

- every section renders the static design's exact markup;
- editors fill in fields in the sidebar;
- there is no page builder and no required plugin.

For a static-site generator, see [static-site generators](static-site-generators.md). The principles (parity, editable content, lean) are the same.

## Layout

```
theme/
  style.css            theme header only, with License: GPL-2.0-or-later (or compatible) and a Text Domain
  functions.php        setup, includes, assets (no logic beyond wiring)
  inc/                 one file per concern: post-types.php, blocks.php, settings.php, seo.php, covers.php …
  inc/blocks/<name>.php   block registration: attributes = editable fields, with the design's content as defaults
  parts/blocks/<name>.php markup copied from the static design, every string from an attribute, every value escaped
  parts/               header, footer, cards, hero, share row…
  assets/css/site.css  the static design's stylesheet (kept identical)
  assets/js/site.js    the static design's script (kept identical) + small CMS-only blocks
  assets/js/blocks-editor.js   the generic sidebar fields (text, textarea, url, image, select, repeater)
  assets/fonts/        self-hosted woff2 files plus the licence
  languages/           translations (wrap every theme string in __() / esc_html__() with the text domain)
  templates: front-page.php, page.php, single.php, single-<type>.php, archive.php, 404.php …
```

WordPress themes in the official directory must be GPL-compatible. Code you hand over to a project should carry a licence anyway, so state it in `style.css`.

## Design blocks

- **Registration:** `register_block_type()` with an `attributes` schema and a `render_callback` that includes `parts/blocks/<name>.php`.
- **Defaults:** the static design's content. A freshly inserted block looks exactly like the design.
- **Editor sidebar:** one generic field renderer, driven by the attribute schema with a label, help text and type. Add a **repeater** for lists (cards, FAQ items, logos).
- **Filter empty repeater items** at render time, so a half-filled row never prints an empty card.
- **Preview:** use `ServerSideRender` in the editor, so editors see the real section.
- **Output:** escape everything with `esc_html()`, `esc_attr()`, `esc_url()`, and `wp_kses_post()` for rich text.
- **Rich text and `unfiltered_html`:** rich-text attributes are filtered for users without `unfiltered_html`. On multisite, only Super Admins have it, and `DISALLOW_UNFILTERED_HTML` removes it for everyone. Design fields so they never need raw HTML: use links and lists as structured fields.

## One settings screen for site-wide values

One screen holds the values that appear in many places:

- the **release version and date**. Commands and links use `{version}`, so one edit updates every download;
- the community links (chat, GitHub, mailing list), plus the GitHub stars (manual, or a cached API fetch);
- the header CTA, the footer text and the blog headline;
- the newsletter provider IDs;
- the AI-search summary served as `llms.txt`.

Store them in one option array, registered with `register_setting()` and a sanitize callback.

**Who can save it:** `options.php` requires `manage_options` unless you filter `option_page_capability_{option_group}`. To let content admins (Editors) change these values, add the menu page with their capability *and* filter that hook. Otherwise their saves fail.

## Content types

- **Register:** use `register_post_type()` and `register_taxonomy()`. Expose fields with `register_post_meta()`, and edit them in a document-sidebar panel.
  - The post type must support **`custom-fields`** (`'supports' => [ …, 'custom-fields' ]`). Without it, REST ignores the meta: the panel appears to work but saves nothing.
  - Pass `'show_in_rest' => true`, `'single' => true`, `'type' => …` and a `sanitize_callback`. Array or object meta needs `'show_in_rest' => [ 'schema' => … ]`.
  - **Protected meta** (keys starting with `_`) needs an `auth_callback` returning `current_user_can( 'edit_post', $post_id )` to be writable through REST.
- **Types without their own pages** (for example tutorials that are just outbound links):
  - set `publicly_queryable => false` and `rewrite => false`;
  - set `rewrite => false` on their taxonomies, so stray URLs don't resolve to odd archives;
  - forward the old URLs to the item's link on a 404 with a **301**, because these items will never have pages.
- **Required fields:** enforce them on publish in every path, not just the block editor.
  - **Block editor:** `rest_pre_insert_{post_type}` can return a `WP_Error`, and the editor shows its message. The incoming meta is in `$request['meta']` (not yet saved), and `$request['status']` is missing when an already-published post is updated, so fall back to the stored status.
  - **Quick Edit and Bulk Edit:** `wp_insert_post_data` can't show an error. It can only keep the post a draft (set `post_status`), so pair it with an admin notice that explains why.
  - Drafts can be incomplete.
- **Events:**
  - Store local date, end date, start time (24-hour) and an IANA time zone. Derive the UTC start and end once, in a helper used by cards, the single page, the `.ics` file and the schema.
  - Upcoming and past are computed from the end date.
  - Recording and slides links are optional, and add their buttons only after the event.
  - Events are **created by admins only**: no automatic recurring entries.
- **Ordering:** give adopters an explicit *position*; tutorials and posts run newest first.

## Thin entries

An entry without real content of its own gets no page of its own. Its address forwards to its external link, and it stays out of the sitemap.

- **Use 302** when the target may change, or the item may gain content later. For example, an event links to its registration, then to its recording.
- **Use 301** when the item will never have a page (see above).
- **Sitemap exclusion:** filter `wp_sitemaps_posts_query_args`, or remove the type with `wp_sitemaps_post_types`. Core already lists only viewable types. If an SEO plugin is active, it replaces the core sitemap, so use the plugin's exclusion settings or filters, or mark the entries `noindex`.

## Standard covers

Generate the cover in the editor's browser (a `<canvas>`) on save:

1. Upload it with `wp.apiFetch` to `/wp/v2/media`, attached to the post. Mark it with a registered attachment meta key (such as `_standard_cover`, with an `auth_callback`) recording what it was drawn from.
2. Set it as `featured_media`, and save again.
3. When the inputs change, draw a new cover and delete the old standard ones. Never touch an uploaded image.
4. Delete standard covers with their post (a `before_delete_post` hook).
5. Users without `upload_files` (Contributors) simply get no cover: fail silently, not with an error.
6. Add a "Create standard covers" screen under Posts and Events for existing content. Protect it with a capability check and a nonce.

## Blog

- The setup script creates the category set, each with its cover picture (term meta).
- Exclude the default category from cover selection.
- **Multiple authors:** use a taxonomy or a meta list, edited in a sidebar panel. Author archives follow it.

## SEO in the theme

See [SEO and AI search](seo-and-ai-search.md). In WordPress:

- **Titles and descriptions:** a "Search appearance" panel on every post and page, with a live **character counter**. It falls back to the excerpt, then to the first paragraph.
- **JSON-LD:** emitted per template from the same data the page shows.
- **SEO plugins:** if one is active, **hand over**.
  - Detect it through its version constant or main class (`WPSEO_VERSION`, `RankMath`, `AIOSEO_VERSION`, `SEOPRESS_VERSION`), and verify for the plugin you meet.
  - Stop printing your own titles, meta tags and schema.
  - Hide your "Search appearance" panel, so editors don't fill in two places.
  - Move thin-entry exclusions to the plugin (see above).
- **Sitemap:** the core sitemap is `/wp-sitemap.xml`.
- **`robots.txt`:** the `robots_txt` filter only applies when no physical `robots.txt` file exists. Check the server.
- **`llms.txt`:** a small `template_redirect` handler (or a rewrite rule) that prints the setting as `text/plain`.

## Turn off what the design doesn't have

- **No search box, no search:** send `?s=` queries to a 404, and unregister the core Search block.
- Disable comments if they aren't used, and remove the emoji scripts and the other head clutter.
- **Block styles:** load only those used.
  - WordPress 6.9 and later does this for classic themes by default.
  - On earlier versions, `add_filter( 'should_load_separate_core_block_assets', '__return_true' )` enables it, but the styles print in the footer. Check for a flash of unstyled content.

## Roles

Defaults matter, because two kinds of admin are common:

| Role | Can do | Notes |
|---|---|---|
| Administrator | Everything: theme settings, menus, users, plugins | Usually the site team. On multisite, plugins and `unfiltered_html` belong to the Super Admin |
| Editor | All posts, pages and custom types; categories; media | **Can't edit menus or theme settings by default** (those need `edit_theme_options` / `manage_options`). Grant deliberately (see the settings screen above) if content admins must change them |
| Author / Contributor | Their own posts; Contributors can't upload | Make every feature degrade gracefully for them (covers, media fields) |

Test every content flow **as each role** in the real editor before handover.

## Security

- **Escape all output.** Sanitize all input (meta `sanitize_callback`, settings sanitize callback).
- **Admin screens and actions:** a capability check plus a nonce (`check_admin_referer()` / `wp_verify_nonce()`).
- **Custom REST routes:** always set a `permission_callback`. Use `__return_true` only for truly public, read-only data.
- **No secrets in the theme:** API keys for forms or analytics belong in settings or server configuration, never in code.

## Setup script (WP-CLI)

Run it with `wp eval-file setup-site.php`. It must be **idempotent**: safe to run twice.

It does the following:

- Creates the missing pages, menus (and assigns locations), taxonomies with their terms, settings defaults, front page and posts page, and search-appearance texts.
- **Never overwrites** a page that has content. A separate `load-content.php … force` replaces chosen pages on staging; the old content stays in Revisions.
- Warns when a menu name already exists: it reuses the menu rather than refilling it.
- Removes the starter content (`hello-world`, `sample-page`) if present.

**Before changing anything,** record the current Reading settings (`show_on_front`, `page_on_front`, `page_for_posts`) and the menu locations, so the launch can be rolled back (see the [handover template](../templates/HANDOVER.md)).

**Without WP-CLI:** ship the same logic as a temporary admin page (capability check plus nonce) or a must-use plugin that runs once and is then deleted. Or list the steps for doing it by hand.

## Performance

- Preload the one or two critical fonts.
- Load scripts deferred: `wp_enqueue_script( …, [ 'strategy' => 'defer' ] )` needs WordPress 6.3 or later. No jQuery on the front end unless something needs it.
- Use `srcset` and `sizes` (core does this for attachments), `loading="lazy"` below the fold, and `fetchpriority="high"` on the hero image.
- No CSS or JS on pages that don't use it.

## Gate

- `compare-pages.mjs` passes for every template against its static file, at 1440px and 390px, with the same content loaded, plus a side-by-side visual review.
- Every content type has been created, edited and published in the real editor, as each role.
- No PHP notices with `WP_DEBUG` on.
