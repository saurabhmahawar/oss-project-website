# Lessons learned

These are real problems from a full redesign of a foundation-hosted project's site. Each one cost time; each fix is cheap if you know it up front.

## Content and decisions

1. **Invented content erodes trust instantly.** A single made-up statistic or adopter undoes the rest. Use the facts register, or leave a placeholder and ask.
2. **Don't draft pages nobody asked for:** privacy policies, dedicated pages for single events, extra landing pages. Propose them; build them only when asked.
3. **Category and type names are the owner's decision.** Propose a small set with reasons. Expect a few rounds, and prefer stable groupings (levels, formats) to topic lists that churn.
4. **Don't automate content the owner manages,** such as auto-generated recurring meetings. Everything listed on the site is created by an admin.
5. **Required fields prevent inconsistency.** For example, an event needs a description of a couple of sentences to be published. Drafts stay free; Quick Edit and Bulk Edit are guarded too.
6. **Optional links stay optional.** Recording and slides buttons appear only when an admin adds the links; never demand them.

## CMS build

7. **Thin pages:** listing items without their own content shouldn't have their own page. Forward them to their external link (302 if the link may change, 301 if the item will never have a page) and keep them out of the sitemap.
8. **Non-public types still get rewrite rules** unless you set `rewrite => false` on the type *and* its taxonomies. Otherwise stray URLs forward somewhere strange (for example the home page).
9. **Filter empty repeater rows at render time,** or a half-filled row prints an empty card.
10. **Single source for anything that repeats:** the release version (with `{version}` in commands and links), community links, the newsletter form. One edit updates every page.
11. **Editors lack menus and theme settings by default** in WordPress. Decide whether content admins need them, and test as that role.
12. **Covers:** an uploaded image must always win, and standard covers must be deleted with their post. Contributors without upload rights must not see an error.
13. **Search with no search box** creates indexable thin pages. Turn it off (404) when the design has none.
14. **Smooth scrolling breaks automated tests:** clicks and measurements land in the wrong place. Set `scroll-behavior: auto` in test runs.
15. **Copy buttons fail on `http://`.** The Clipboard API needs a secure context: ship a fallback and an honest failure message.
16. **Gallery and layout blocks inside prose** can be broken by theme grid rules. Scope layout rules with low specificity (`:where()`).

## Design

17. **Check every section junction.** Where backgrounds change, a near-identical shade or a grey band before a dark call to action reads as a bug.
18. **Too many repeats of the same fact** (for example the date in the hero, the facts row, the cover and the body) feels sloppy. Show each fact once, where it's most useful.
19. **Covers carry only stable information:** category or type, title, date. Time and place belong on the page.

## Process

20. **Static and CMS drift silently.** Compare them per template after every visible change (`compare-pages.mjs`), and land the change in both.
21. **Measure, don't eyeball:** page-height comparisons, 13-screen checks and link crawls find what screenshots miss.
22. **Re-verify claims before stating them.** Several "bugs" turned out to be already handled; checking the code first avoided wrong reports.
23. **Report coverage honestly:** list what's built, tested and not tested. Never call an empty page tested.
24. **Keep "what's left" lists relevant:** leave out items the owner has said are handled or deferred, and lead with what can be done now.
25. **Verify the package, not just the source:** unzip it and compare. Stray `.DS_Store` files and dev scripts slip in.
26. **Checking tools must fail loudly.** A check that measures a browser error page, or finds zero pages, and then reports "ok" is worse than no check. Every tool here fails when it can't check, and `tests/run.sh` proves it.
