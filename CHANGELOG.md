# Changelog

## 1.1.0

- Tools fail instead of passing when a page doesn't load, returns an HTTP error, or nothing was checked; Chrome and its
  temporary profile are always cleaned up; unknown options and address-like paths are rejected.
- `check-screens`: flags a missing viewport tag; reduced motion on; tap targets follow WCAG 2.2 SC 2.5.8 more closely;
  the skip list only applies to the edge check.
- `check-seo`: reads attribute values containing apostrophes; handles any JSON-LD shape; flags sitemap URLs that
  redirect, error or are `noindex`; recursive folder scans; title 30–60 and description 70–160 characters.
- `check-links`: probes files instead of downloading them; follows a redirected start URL; ignores code samples and
  preconnect hints; reports sites that refuse automated checks separately; `--list`; fails on internal redirects.
- `check-speed`: throttled to a mid-range phone on 4G; `--budget-lcp`.
- `check-topics`: leaves out header, footer and navigation; fails when a topic is covered nowhere.
- A test suite (`tests/run.sh`) with fixtures, and a test server.
- Guidance: static-site generators; foundation website rules; consent; security, signatures and brand pages; rollback;
  WP-CLI fallback; the 301 vs 302 rule for thin entries; WordPress accuracy fixes (meta needs `custom-fields`,
  settings capability, SEO-plugin sitemaps, block styles by version, `unfiltered_html`, nonces and permissions).

## 1.0.0

- First release: workflow, references, templates and six checking tools.
