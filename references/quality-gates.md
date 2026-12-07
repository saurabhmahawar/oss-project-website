# Phase 7: Quality gates

Run every gate before handover, and again after any late change to the parts it covers. Report results in the format from `SKILL.md`: what passed, how it was checked, and what wasn't checked.

| # | Gate | How | Pass when |
|---|---|---|---|
| 1 | **Design parity** | `node scripts/compare-pages.mjs <static.html> <built-url>` for every template, with the **same content** loaded on both sides, plus a side-by-side visual review (the tool compares structure and heights, not colours, fonts or wording) | All checks pass at 1440px and 390px; no visible difference |
| 2 | **Responsive** | `node scripts/check-screens.mjs <every page>` | Clean on 13 screens (deliberate scrollers in `--skip`) |
| 3 | **Accessibility** | Gate 2 plus a manual keyboard pass, a screen-reader spot check (VoiceOver or NVDA) on home, a listing and a form, and a contrast check of every token pair | No keyboard traps, visible focus everywhere, labelled controls, contrast at AA |
| 4 | **SEO** | `python3 scripts/check-seo.py --sitemap <url>/wp-sitemap.xml <extra urls>` | No problems, no duplicate titles; JSON-LD validates |
| 5 | **Links** | `python3 scripts/check-links.py <staging-url>` | No broken links or images; internal redirects fixed |
| 6 | **Speed** | `node scripts/check-speed.mjs <key pages> --budget-kb 1500 --budget-lcp 2500` (a throttled phone on 4G) | Within budget; CLS near 0. After launch, field Core Web Vitals (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1), once there's enough traffic to report |
| 7 | **Editability** | For each page, list every visible string, link, image and number, and where an editor changes it | Nothing hard-coded except owner-agreed fixed visuals |
| 8 | **Real editor** | As each role: create, edit, publish and delete each content type; upload and replace images; use every sidebar field and repeater (or, with a static-site generator, open a pull request that adds each content type) | Output matches the design; no errors; required-field rules work everywhere they can be bypassed (editor, Quick Edit, Bulk Edit, or schema validation in CI) |
| 9 | **Content truth** | Trace every number and claim on the site to the facts register | Every one has a source and a date |
| 10 | **Lean** | Search for every file, function, class, CSS selector, option and asset: is it used? | Nothing unused; no dev files, no debug output |
| 11 | **Package** | Unzip the handover zips and compare them with the source | Identical; no `.DS_Store`, no secrets, no local-only settings |

## Notes

- **Lab vs field:** even throttled, a lab run on one machine isn't what visitors experience. Use it to compare pages and builds, and judge the real experience from field data.
- **The tools are tested too:** run `tests/run.sh` after changing any of them.
- **Empty pages aren't tested pages.** Gate 8 needs real content in every type. Seed sample content on staging if the real content isn't loaded yet, and say so.
- **Re-run after fixes.** A fix that isn't re-checked isn't done.
