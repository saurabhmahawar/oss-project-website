# Phase 4: Static design

The static design is a working website: plain HTML, one stylesheet and one script. It's the visual source of truth that the CMS must match.

## Build rules

- **Every template:** each page type, plus listing pages with filters, a single item (post, event), empty states and the 404.
- **Real content** from the inventory and facts register. Where a fact is missing, use a visible `[TODO: …]` placeholder, never a plausible fake.
- **No build step required** to open it. Relative links work from `file://`, so anyone can review it.
- **Mobile first,** with fluid type and spacing from the tokens. Layout switches at content-driven breakpoints, not device names.
- **Progressive enhancement:** content and links work without JavaScript; JS adds filters, tabs, copy buttons and menus.
- **One source per thing:**
  - one stylesheet with tokens at the top;
  - one script with small, named blocks;
  - images in modern formats (WebP or AVIF) at the sizes used, with `width` and `height` to prevent layout shift.

## Interactions that need care

- **Copy buttons:** `navigator.clipboard` needs a secure context (HTTPS or localhost).
  - Fall back to a hidden `textarea` with `document.execCommand('copy')`.
  - Show "Copied" only when it really worked; otherwise say "Couldn't copy, select the text instead".
- **Filters:** use buttons with `aria-pressed`, a live region announcing "Showing N items", and counts that match.
- **Code highlighting:** a few lines of client-side colouring for the languages your docs use (shell, YAML and JSON, plus the project's own) beat a plugin. Auto-detect the language; no dropdown for editors to forget.
- **Add to calendar:** generate the `.ics` file in the browser from the event's start, end and time zone (UTC in the file). With no start time, write an all-day event.
- **Newsletter:** post to the provider's forms API, and show real success and failure states. Include the consent wording the owner chose. Test with one real signup.
- **Third-party embeds** (video, maps, social): load them only after a click, or in their privacy-enhanced modes, unless the owner's consent setup covers them.
- **Smooth scrolling:** turn it off in automated tests (`scroll-behavior: auto`), or measurements and clicks land in the wrong place.

## Checks before review

```sh
node scripts/check-screens.mjs *.html --skip ".carousel, .code-scroll"
python3 scripts/check-seo.py .
```

Also run a keyboard-only pass through every template, and a check of every section junction.

## Gate

- The 13-screen check is clean, apart from deliberate scrollers listed in `--skip`.
- The keyboard pass is clean, and the SEO basics are present.
- The owner has reviewed every template.
