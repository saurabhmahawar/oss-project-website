#!/usr/bin/env node
// Responsive check on 13 screen shapes, from a 320px phone to a 2560px desktop, with reduced motion on.
// For every page: a missing viewport meta tag; and for every screen: sideways scrolling, elements straddling the screen
// edge, text under 12px, small tap targets, and JavaScript errors.
//
// The tap-target check is a heuristic for WCAG 2.2 SC 2.5.8 (24x24px): a smaller target passes when a 24px circle on its
// centre touches no other target, or when it sits in running text (its parent has words of its own). Confirm edge cases by hand.
//
// Usage: node check-screens.mjs <url-or-file> [...] [--skip "<css>"] [--host-map host=ip]
//   --skip      elements allowed to extend past the edge on purpose (carousels, wide code, data tables); by default
//               pre, table, [aria-hidden="true"] and visually-hidden helpers. Only the edge check skips them.
//   --host-map  resolve a local dev hostname, e.g. --host-map mysite.local=127.0.0.1
// Exit code 1 when any page has a problem or doesn't load, 2 on a usage error.
import { launch, setup } from './lib/browser.mjs';

const { urls, hostMap, opts } = setup('check-screens.mjs <url-or-file> [...] [--skip "<css>"] [--host-map host=ip]', ['skip']);
const SCREENS = [
  ['phone 320', 320, 568, true], ['phone 375', 375, 667, true], ['phone 390', 390, 844, true], ['phone 430', 430, 932, true],
  ['phone sideways 667', 667, 375, true], ['phone sideways 844', 844, 390, true], ['tablet 768', 768, 1024, true], ['tablet 820', 820, 1180, true],
  ['tablet sideways 1024', 1024, 768, true], ['laptop 1280', 1280, 800, false], ['laptop 1440', 1440, 900, false],
  ['desktop 1920', 1920, 1080, false], ['desktop 2560', 2560, 1440, false],
];
const SKIP = ['pre', 'table', '[aria-hidden="true"]', '.sr-only', '.screen-reader-text', '.visually-hidden', opts.skip].filter(Boolean).join(', ');

const CHECK = `(() => {
  const W = document.documentElement.clientWidth, out = [], small = [], targets = [];
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : '');
  const inline = (e) => [...(e.parentElement?.childNodes || [])].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    if (!r.width || !r.height || cs.visibility === 'hidden' || cs.display === 'none' || cs.position === 'fixed') continue;
    // only elements that straddle an edge; ones parked fully off-screen on purpose (skip links) are fine
    if (!e.closest(${JSON.stringify(SKIP)}) && ((r.right > W + 1 && r.left < W) || (r.left < -1 && r.right > 0))) out.push(name(e) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
    const ownText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (ownText && parseFloat(cs.fontSize) < 12 && r.width > 1 && r.height > 1) small.push(name(e) + ' ' + cs.fontSize);
    if (e.matches('a[href], button, input:not([type=hidden]), select, textarea, summary') && r.right > 0 && r.left < W) targets.push({ e, r });
  }
  const centre = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  const hitsRect = ([x, y], r) => { const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom); return dx * dx + dy * dy < 144; };
  const undersized = targets.filter((t) => (t.r.width < 24 || t.r.height < 24) && !inline(t.e));
  const taps = undersized.filter((t) => { const c = centre(t.r); return targets.some((o) => o !== t && (hitsRect(c, o.r) ||
    (undersized.includes(o) && Math.hypot(c[0] - centre(o.r)[0], c[1] - centre(o.r)[1]) < 24))); })
    .map((t) => name(t.e) + ' ' + Math.round(t.r.width) + 'x' + Math.round(t.r.height));
  const uniq = (a) => [...new Set(a)].slice(0, 4);
  return { viewport: !!document.querySelector('meta[name="viewport"]'), sideways: document.documentElement.scrollWidth > W, out: uniq(out), small: uniq(small), taps: uniq(taps) };
})()`;

const b = await launch({ hostMap, reducedMotion: true });
let errors = [];
b.on('Runtime.exceptionThrown', (p) => errors.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text || '').split('\n')[0]));
let failed = 0;
for (const url of urls) {
  const problems = [];
  let viewportChecked = false;
  for (const [label, w, h, mobile] of SCREENS) {
    errors = [];
    const loaded = await b.open(url, { width: w, height: h, mobile, scroll: false });
    if (!loaded.ok) { problems.push(loaded.error); break; }
    const r = await b.evaluate(CHECK);
    if (!viewportChecked) { viewportChecked = true; if (!r.viewport) problems.push('no <meta name="viewport"> tag: phones lay the page out about 980px wide'); }
    const p = [];
    if (r.sideways) p.push('SIDEWAYS SCROLL');
    if (r.out.length) p.push('outside the screen: ' + r.out.join(', '));
    if (r.small.length) p.push('text under 12px: ' + r.small.join(', '));
    if (r.taps.length) p.push('tap targets under 24px: ' + r.taps.join(', '));
    if (errors.length) p.push('JS: ' + [...new Set(errors)].join(' | '));
    if (p.length) problems.push(`${label} (${w}x${h}): ${p.join(' ; ')}`);
  }
  if (problems.length) { failed++; console.log(`FAIL ${url}\n   ${problems.join('\n   ')}`); } else console.log(`ok   ${url}  (${SCREENS.length} screens)`);
}
console.log(failed ? `\n${failed} of ${urls.length} page(s) with problems` : `\nall ${urls.length} page(s) ok on all ${SCREENS.length} screens`);
process.exit(failed ? 1 : 0);
