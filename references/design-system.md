# Phase 3: Design direction and system

## Choosing a direction

1. Build **2–3 distinct directions**. For example:
   - brand-led dark;
   - light editorial;
   - a high-contrast technical look.
2. Apply each to the **home hero plus one dense inner page** (a listing or downloads page), using **real content**. Lorem ipsum hides the problems.
3. Present them side by side, with a one-line rationale and a recommendation.
4. Get an **explicit choice**, and write the rejected directions down so later sessions don't drift back to them.
5. Iterate only within the chosen direction from now on.

## Tokens

Define these once, as CSS custom properties, and use only them:

- **Colour:** background, surface, raised surface, border, text, muted text, accent, secondary accent, success, warning and danger, and focus ring.
  - Check each text/background pair: **4.5:1** for body text, **3:1** for large text (24px, or 18.66px bold) and UI components.
- **Type:**
  - one or two families with open licences (the SIL Open Font License is typical);
  - a fluid scale with `clamp()`;
  - line-height around 1.5 for body text, tighter for headings.
- **Space:** a 4px or 8px scale. **Radius, shadow and border widths:** a few named steps each.
- **Motion:** two or three durations and one easing. Honour `prefers-reduced-motion`: no parallax, no auto-animation, instant reveals.

## Fonts

- **Self-host** `woff2` files, subset to the scripts you need (latin, latin-ext). It's faster, and it sends no third-party requests (a privacy issue).
- Use `font-display: swap`, and **preload** only the one or two files used above the fold.
- Include the font licence file next to the fonts.

## Components to design (and reuse everywhere)

Design each of these once:

- header with a mobile menu, and footer;
- buttons (primary, outline, ghost), links with arrows, chips and filter buttons;
- cards: post, event, tutorial, ecosystem item, adopter;
- code blocks with a copy button and syntax colours;
- tabs, accordions and FAQ;
- logo walls, stat tiles (values from the facts register only), timelines;
- forms (newsletter), breadcrumbs, pagination;
- **empty states** ("No upcoming events yet…") and the **404** page.

## Accessibility basics (design-time)

- **Semantics:** landmarks (`header`, `nav`, `main`, `footer`), exactly one `h1` per page, headings that don't skip levels, and `lang` on `<html>`.
- **Keyboard:** a visible focus style on every interactive element, a skip link, a logical tab order, menus that open and close by keyboard, and no keyboard traps.
- **Target size:** at least 24×24px (WCAG 2.2 SC 2.5.8). Aim for 44px on touch.
- **Text alternatives:** meaningful `alt` on content images, `alt=""` on decoration, and labels on icon buttons.
- **Motion and colour:** reduced-motion support. Never rely on colour alone (pair it with text or an icon).

## Standard covers (blog posts and events)

Open-source sites rarely have a designer for every post. Give each category (posts) and each type (events) a **picture**, and generate a consistent cover from it:

- The inputs are the category or type, the title, and the date for events.
- **Generate it on save**, set it as the featured image, and replace it when the inputs change.
- **An uploaded image always wins.**
- Offer a batch tool for existing content.

Keep covers free of details that change or mislead. For events, leave out the time and place: those belong on the page.

## Section junctions

Wherever one section's background meets another's, check the join. Two near-identical shades in a row look like a mistake, and a grey band right before a dark call to action looks broken. Decide each junction deliberately.

## Fixed visuals

Diagrams, animations and illustrations can stay fixed in code **if the owner agrees** that they won't change. Note the agreement in the handover, so "everything is editable" stays a true statement.

## Gate

One direction is approved. Tokens and components are documented in the static design (a hidden style-guide page or the stylesheet's header), and contrast is checked for every pair.
