#!/usr/bin/env node
// Page weight and loading for a mid-range phone on a 4G connection: 390x844 @2x, cache off, CPU slowed 4x, network
// throttled to 150 ms latency, 1.6 Mbit/s down, 750 kbit/s up (similar to common lab presets). Reports kilobytes, requests,
// render-blocking files, Largest Contentful Paint and Cumulative Layout Shift.
// Lab numbers from your machine: compare pages and builds with them, and judge the real experience from field data
// (Core Web Vitals in Search Console or PageSpeed Insights) once the site has traffic.
//
// Usage: node check-speed.mjs <url-or-file> [...] [--budget-kb N] [--budget-lcp MS] [--host-map host=ip]
// Exit code 1 when a page doesn't load or exceeds a budget you set, 2 on a usage error.
import { launch, setup } from './lib/browser.mjs';

const { urls, hostMap, opts } = setup('check-speed.mjs <url-or-file> [...] [--budget-kb N] [--budget-lcp MS] [--host-map host=ip]', ['budget-kb', 'budget-lcp']);
const budgetKb = Number(opts['budget-kb'] || 0), budgetLcp = Number(opts['budget-lcp'] || 0);
const b = await launch({ hostMap });
let reqs = new Map();
b.on('Network.responseReceived', (p) => reqs.set(p.requestId, { url: p.response.url, bytes: 0 }));
b.on('Network.loadingFinished', (p) => { if (reqs.has(p.requestId)) reqs.get(p.requestId).bytes = p.encodedDataLength; });
await b.send('Network.setCacheDisabled', { cacheDisabled: true });
await b.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
await b.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__lcp = 0; window.__cls = 0;
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });` });
console.log('page'.padEnd(48), 'KB'.padStart(6), 'requests', ' LCP ms', '   CLS', '  render-blocking');
let failed = 0;
for (const url of urls) {
  reqs = new Map();
  const loaded = await b.open(url, { width: 390, height: 844, mobile: true, scale: 2, settle: 2500, scroll: false });
  const label = (url.length > 48 ? '…' + url.slice(-47) : url).padEnd(48);
  if (!loaded.ok) { failed++; console.log(label, `FAIL ${loaded.error}`); continue; }
  const r = await b.evaluate(`({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3),
    blocking: performance.getEntriesByType('resource').filter((e) => e.renderBlockingStatus === 'blocking').map((e) => e.name.split('/').pop().split('?')[0] || e.name) })`);
  const all = [...reqs.values()], kb = Math.round(all.reduce((a, x) => a + x.bytes, 0) / 1024);
  const over = [budgetKb && kb > budgetKb && `over ${budgetKb} KB`, budgetLcp && r.lcp > budgetLcp && `LCP over ${budgetLcp} ms`].filter(Boolean);
  if (over.length) failed++;
  console.log(label, String(kb).padStart(6), String(all.length).padStart(8), String(r.lcp).padStart(7), String(r.cls).padStart(6),
    '  ' + (r.blocking.join(', ') || '-') + (over.length ? '   FAIL ' + over.join(', ') : ''));
}
process.exit(failed ? 1 : 0);
