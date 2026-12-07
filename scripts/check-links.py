#!/usr/bin/env python3
"""Broken links: crawls a site from its start URL (same host as the start URL's final address, up to --max pages) and
checks every link and image it finds, internal and external, without downloading files (HEAD, or a one-byte GET).
Reports broken links (4xx, 5xx, no response) with the pages that contain them, internal links that redirect (point them
at the final address), and external links that refuse automated checks (401/403/429/999: check those by hand).
Links inside <pre>, <code>, <script>, <style>, <template>, <textarea> and HTML comments, and preconnect/dns-prefetch
hints, are ignored. External sites are only requested, never crawled.

Usage: python3 check-links.py https://staging.example.org/ [--max 300] [--no-external] [--list]
  --list  print every page crawled (an inventory of reachable pages)
Exit code 1 when anything is broken or an internal link redirects. Standard library only.
"""
import argparse, html as H, re, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _fetch import fetch, probe

ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
ap.add_argument('start'); ap.add_argument('--max', type=int, default=300)
ap.add_argument('--no-external', action='store_true'); ap.add_argument('--list', action='store_true')
a = ap.parse_args()
norm = lambda u: urllib.parse.urldefrag(u)[0]
SKIP = re.compile(r'^(mailto:|tel:|javascript:|data:|#)', re.I)
FILES = re.compile(r'\.(png|jpe?g|gif|webp|avif|svg|ico|pdf|zip|gz|tgz|jar|tar|dmg|exe|css|js|mjs|json|xml|txt|woff2?|mp4|webm|mp3)(\?|$)', re.I)
QUIET = re.compile(r'<(pre|code|script|style|template|textarea)\b.*?</\1>|<!--.*?-->', re.S | re.I)
HINTS = re.compile(r'<link\b[^>]*\brel\s*=\s*["\'][^"\']*(preconnect|dns-prefetch)[^"\']*["\'][^>]*>', re.I)

status, first, _ = fetch(a.start)
if status != 200:
    print(f'FAIL start URL {a.start} returned {status or "no response"}'); sys.exit(1)
host = urllib.parse.urlsplit(first).netloc  # after any redirect (http->https, apex->www)
found, crawled, queue = {}, [], [norm(first)]
while queue and len(crawled) < a.max:
    page = queue.pop(0)
    if page in crawled: continue
    crawled.append(page)
    status, final, text = fetch(page)
    if status != 200 or '<html' not in text[:3000].lower(): continue
    text = HINTS.sub(' ', QUIET.sub(' ', text))
    for attr, raw in re.findall(r'\s(href|src)\s*=\s*["\']([^"\']+)["\']', text, re.I):
        raw = H.unescape(raw.strip())
        if SKIP.match(raw): continue
        link = norm(urllib.parse.urljoin(final, raw))
        if not link.startswith('http'): continue
        found.setdefault(link, set()).add(page)
        if urllib.parse.urlsplit(link).netloc == host and attr.lower() == 'href' and not FILES.search(link) and link not in crawled:
            queue.append(link)
if queue: print(f'warning: stopped after --max {a.max} pages; {len(set(queue) - set(crawled))} more not crawled', file=sys.stderr)

internal = lambda u: urllib.parse.urlsplit(u).netloc == host
check = [u for u in found if not (a.no_external and not internal(u))]
with ThreadPoolExecutor(8) as pool: results = list(pool.map(lambda u: (u, *probe(u)), check))

where = lambda u: ', '.join(sorted(found[u])[:3]) + (' …' if len(found[u]) > 3 else '')
broken = sorted((u, s) for u, s, _ in results if (s == 0 or s >= 400) and not (s in (401, 403, 429, 999) and not internal(u)))
unverified = sorted((u, s) for u, s, _ in results if s in (401, 403, 429, 999) and not internal(u))
moved = sorted((u, f) for u, s, f in results if s and s < 400 and internal(u) and norm(f) != u)
for u, s in broken: print(f'BROKEN {s or "no response"} {u}\n       on: {where(u)}')
for u, f in moved: print(f'MOVED  {u} -> {f}\n       on: {where(u)}')
for u, s in unverified: print(f'CHECK BY HAND ({s}) {u}\n       on: {where(u)}')
if a.list: print('\npages crawled:\n' + '\n'.join(crawled))
print(f'\n{len(crawled)} pages crawled, {len(check)} links checked: {len(broken)} broken, {len(moved)} internal redirects, {len(unverified)} to check by hand')
sys.exit(1 if broken or moved else 0)
