#!/usr/bin/env node
// Compare a built page (CMS, framework) with its approved static design, structurally. At 1440px and 390px (reduced motion):
// where the first section starts, and every top-level section's tag, classes and height (within 2px). At 1440px: server
// warnings in the page, exactly one h1, duplicate ids, broken images, JS errors and failed requests. At 10 widths:
// sideways scrolling the design doesn't have.
//
// It compares structure and size, not colours, fonts or wording, so also review both pages side by side. Heights only
// match when both hold the same content: load the design's content into the CMS before comparing listings and singles.
//
// Usage: node compare-pages.mjs <design-url-or-file> <built-url> [--sections "<css>"] [--host-map host=ip]
//   --sections  the top-level blocks to compare (default "body > header, main > *, body > footer")
// Exit code 1 when anything differs or a page doesn't load, 2 on a usage error.
import { launch, setup } from './lib/browser.mjs';

const usage = 'compare-pages.mjs <design-url-or-file> <built-url> [--sections "<css>"] [--host-map host=ip]';
const { urls, hostMap, opts } = setup(usage, ['sections']);
if (urls.length !== 2) { console.error(`error: give exactly two pages\nusage: ${usage}`); process.exit(2); }
const [DESIGN, BUILT] = urls;
const SEL = opts.sections || 'body > header, main > *, body > footer';
const WIDTHS = [320, 360, 390, 414, 600, 768, 1024, 1280, 1440, 1920];
const builtHost = /^https?:/.test(BUILT) ? new URL(BUILT).host : null;

const b = await launch({ hostMap, reducedMotion: true });
let errors = [];
b.on('Runtime.exceptionThrown', (p) => errors.push('JS error: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0]));
b.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') errors.push('console error: ' + p.args.map((a) => a.value ?? a.description).join(' ').slice(0, 200)); });
b.on('Network.responseReceived', (p) => { if (p.response.status >= 400 && (!builtHost || new URL(p.response.url).host === builtHost)) errors.push(`HTTP ${p.response.status}: ${p.response.url}`); });
b.on('Network.loadingFailed', (p) => { if (!p.canceled && p.type !== 'Ping') errors.push('failed request: ' + p.errorText); });

const SECTIONS = `(() => { try { return [...document.querySelectorAll(${JSON.stringify(SEL)})].filter((e) => e.tagName !== 'SCRIPT').map((e) =>
  e.tagName.toLowerCase() + ([...e.classList].length ? '.' + [...e.classList].join('.') : '') + ' ' + Math.round(e.getBoundingClientRect().height)); }
  catch (e) { return { error: 'invalid --sections selector' }; } })()`;
const TOP = `(() => { try { const e = document.querySelector(${JSON.stringify(SEL)}); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : -1; } catch { return -1; } })()`;
const OVERFLOW = 'document.documentElement.scrollWidth > document.documentElement.clientWidth';
const PAGE = `(() => ({
  broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.loading !== 'lazy').map((i) => i.currentSrc || i.src),
  h1: document.querySelectorAll('h1').length,
  dupIds: [...new Set([...document.querySelectorAll('[id]')].map((e) => e.id).filter((v, i, a) => a.indexOf(v) !== i))],
  serverWarnings: /<b>(Warning|Fatal error|Notice|Deprecated|Parse error)<\\/b>:/.test(document.documentElement.innerHTML)
    || /(^|\\n)(PHP )?(Warning|Fatal error|Notice|Deprecated|Parse error): .+ on line \\d+/.test(document.body?.innerText || '')
    || /Traceback \\(most recent call last\\)/.test(document.body?.innerText || ''),
}))()`;

let problems = 0;
const say = (ok, msg) => { if (!ok) problems++; console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const load = async (url, o) => { const r = await b.open(url, o); if (!r.ok) { say(false, `${url}: ${r.error}`); console.log(`  ${problems} problem(s)`); process.exit(1); } };
console.log(`\ndesign: ${DESIGN}\nbuilt:  ${BUILT}`);
for (const width of [1440, 390]) {
  await load(DESIGN, { width }); const d = await b.evaluate(SECTIONS), dTop = await b.evaluate(TOP);
  errors = []; await load(BUILT, { width }); const w = await b.evaluate(SECTIONS), wTop = await b.evaluate(TOP);
  if (d.error || w.error) { say(false, d.error || w.error); break; }
  if (!d.length || !w.length) { say(false, `no sections found with "${SEL}" (design ${d.length}, built ${w.length}): set --sections`); break; }
  say(Math.abs(dTop - wTop) <= 1, `first section starts at the same place at ${width}px (built ${wTop}px, design ${dTop}px)`);
  const rows = []; let same = true;
  for (let i = 0; i < Math.max(d.length, w.length); i++) {
    const a = d[i] || '(none)', c = w[i] || '(none)';
    const [an, ah] = [a.replace(/ -?\d+$/, ''), +a.split(' ').pop()], [cn, ch] = [c.replace(/ -?\d+$/, ''), +c.split(' ').pop()];
    const match = an === cn && Math.abs(ah - ch) <= 2;
    if (!match) same = false;
    rows.push(`${match ? '        ' : '   >>>  '}${a.padEnd(56)} | ${c}`);
  }
  say(same, `${d.length} sections at ${width}px ${same ? 'match the design' : 'differ (design | built):'}`);
  if (!same) console.log(rows.join('\n'));
  if (width === 1440) {
    const p = await b.evaluate(PAGE);
    say(!p.serverWarnings, 'no server warnings in the page');
    say(p.h1 === 1, `exactly one h1 (found ${p.h1})`);
    say(!p.dupIds.length, 'no duplicate ids' + (p.dupIds.length ? ': ' + p.dupIds.join(', ') : ''));
    say(!p.broken.length, 'no broken images' + (p.broken.length ? ': ' + p.broken.join(', ') : ''));
    say(!errors.length, 'no JS errors or failed requests' + (errors.length ? ':\n         ' + [...new Set(errors)].join('\n         ') : ''));
  }
}
if (!problems) {
  const extra = [];
  for (const width of WIDTHS) {
    await load(DESIGN, { width, scroll: false }); const d = await b.evaluate(OVERFLOW);
    await load(BUILT, { width, scroll: false }); const w = await b.evaluate(OVERFLOW);
    if (w && !d) extra.push(width);
  }
  say(!extra.length, 'no sideways scrolling the design does not have' + (extra.length ? ` (at ${extra.join(', ')}px)` : ''));
}
console.log(problems ? `  ${problems} problem(s)` : '  all checks passed');
process.exit(problems ? 1 : 0);
