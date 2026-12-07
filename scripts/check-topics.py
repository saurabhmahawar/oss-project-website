#!/usr/bin/env python3
"""Topic coverage: for each search topic (a regular expression), how often it appears in each page's main text (header,
footer and navigation are left out, since they repeat on every page) and whether it is in the page's [T]itle,
[D]escription, [H]eadings (h1-h3) and [S]tructured data. Shows which topics the site never covers, so gaps are a decision.

Usage: python3 check-topics.py topics.json <url | file.html | folder> [...] [--sitemap URL]
topics.json (UTF-8, case-insensitive patterns): {"self-hosting": "self[- ]host", "kubernetes": "kubernetes|k8s"}
Exit code 1 when any topic is covered nowhere.
"""
import argparse, html as H, json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _fetch import pages

ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
ap.add_argument('topics'); ap.add_argument('targets', nargs='*'); ap.add_argument('--sitemap')
a = ap.parse_args()
TOPICS = json.loads(Path(a.topics).read_text(encoding='utf-8'))
strip = lambda s: H.unescape(re.sub(r'<[^>]+>', ' ', s))
total, where, checked = {t: 0 for t in TOPICS}, {t: [] for t in TOPICS}, 0
for name, status, _, h, _ in pages(a.targets, a.sitemap):
    if status != 200: print(f'warning: {name} returned {status}', file=sys.stderr); continue
    checked += 1
    low = h.lower()
    head = h[:low.find('</head>')] if '</head>' in low else ''
    title = (re.search(r'<title[^>]*>(.*?)</title>', head, re.S | re.I) or [None, ''])[1]
    desc = (re.search(r'<meta\b[^>]*name\s*=\s*["\']description["\'][^>]*content\s*=\s*(["\'])(.*?)\1', head, re.I | re.S) or [None, None, ''])[2]
    ld = ' '.join(re.findall(r'<script\b[^>]*application/ld\+json[^>]*>(.*?)</script>', h, re.S | re.I))
    body = h[low.find('<body'):] if '<body' in low else h
    body = re.sub(r'<(script|style|svg|header|footer|nav)\b.*?</\1>', ' ', body, flags=re.S | re.I)
    heads = ' '.join(re.findall(r'<h[1-3][^>]*>(.*?)</h[1-3]>', body, re.S | re.I))
    text = strip(body)
    short = name.rstrip('/').split('/')[-1] or name
    for t, rx in TOPICS.items():
        n = len(re.findall(rx, text, re.I)); total[t] += n
        if n:
            marks = ''.join(m for m, src in (('T', title), ('D', desc), ('H', heads), ('S', ld)) if re.search(rx, strip(src), re.I))
            where[t].append(f'{short}:{n}' + (f'[{marks}]' if marks else ''))
if not checked: print('FAIL nothing was checked'); sys.exit(1)
w = max(map(len, TOPICS)) + 2
print('topic'.ljust(w), 'mentions  pages (count, [T]itle [D]escription [H]eading [S]tructured data)')
for t in TOPICS: print(t.ljust(w), str(total[t]).rjust(8), ' ', ' '.join(where[t]) or '-- NOT COVERED --')
sys.exit(1 if any(v == 0 for v in total.values()) else 0)
