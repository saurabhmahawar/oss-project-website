#!/usr/bin/env python3
"""Search and AI-search basics on every page: title (30-60 characters, unique), meta description (70-160), canonical,
Open Graph and Twitter card tags, robots, exactly one h1, no skipped heading levels, alt on every image, and JSON-LD
structured data that parses (validate its meaning with the Schema.org validator / Rich Results Test).
With --sitemap, every sitemap URL must also answer 200 without redirecting and be indexable.

Usage: python3 check-seo.py <url | file.html | folder> [...] [--sitemap https://site/sitemap.xml] [--types]
Exit code 1 when any page has a problem or nothing was checked. Standard library only.
"""
import argparse, html as H, json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _fetch import pages

ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
ap.add_argument('targets', nargs='*'); ap.add_argument('--sitemap')
ap.add_argument('--types', action='store_true', help='print the structured-data types of every page')
a = ap.parse_args()
if not a.targets and not a.sitemap: ap.error('give URLs, files, a folder, or --sitemap')


def meta(head, attr, name):
    """content of <meta {attr}="{name}" content="..."> in either attribute order; quotes inside the value are fine."""
    for tag in re.findall(r'<meta\b[^>]*>', head, re.I):
        if re.search(rf'\b{attr}\s*=\s*(["\']){re.escape(name)}\1', tag, re.I):
            m = re.search(r'\bcontent\s*=\s*(["\'])(.*?)\1', tag, re.I | re.S)
            return H.unescape(m.group(2)) if m else ''
    return ''


def ld_types(block):
    """@type of every node in a JSON-LD block (object, array, @graph, or arrays of graphs)."""
    data = json.loads(block)
    nodes, out = data if isinstance(data, list) else [data], []
    for n in nodes:
        if not isinstance(n, dict):
            raise ValueError('JSON-LD item is not an object')
        if '@graph' in n:
            out += ld_types(json.dumps(n['@graph']))
            continue
        t = n.get('@type')
        out.append(t if isinstance(t, str) else '/'.join(map(str, t)) if isinstance(t, list) else '(no @type)')
    return out


rows, titles, failed = [], {}, 0
for name, status, final, h, from_sitemap in pages(a.targets, a.sitemap):
    issues = []
    if status != 200:
        issues.append(f'HTTP {status or "no response"}')
    elif final.rstrip('/') != name.rstrip('/') and re.match(r'https?://', name):
        issues.append(f'redirects to {final}' + (' (sitemaps should list final URLs)' if from_sitemap else ''))
    low = h.lower()
    head = h[:low.find('</head>')] if '</head>' in low else h[:low.find('<body')] if '<body' in low else h
    title = H.unescape(re.sub(r'\s+', ' ', (re.search(r'<title[^>]*>(.*?)</title>', head, re.S | re.I) or [None, ''])[1]).strip())
    desc, robots = meta(head, 'name', 'description'), meta(head, 'name', 'robots').lower()
    noindex = 'noindex' in robots
    if noindex and from_sitemap: issues.append('noindex page listed in the sitemap')
    if not title: issues.append('no title')
    elif not 30 <= len(title) <= 60: issues.append(f'title {len(title)} chars')
    if not noindex:
        titles.setdefault(title, []).append(name)
        if not desc: issues.append('no description')
        elif not 70 <= len(desc) <= 160: issues.append(f'description {len(desc)} chars')
        if not re.search(r'<link\b[^>]*\brel\s*=\s*["\']canonical["\']', head, re.I): issues.append('no canonical')
        for prop in ('og:title', 'og:description', 'og:image'):
            if not meta(head, 'property', prop): issues.append('no ' + prop)
        if not meta(head, 'name', 'twitter:card'): issues.append('no twitter:card')
    body = h[low.find('<body'):] if '<body' in low else h
    h1 = len(re.findall(r'<h1[\s>]', body, re.I))
    if h1 != 1: issues.append(f'{h1} h1')
    levels = [int(x) for x in re.findall(r'<h([1-6])[\s>]', body, re.I)]
    skips = sorted({f'h{x}>h{y}' for x, y in zip(levels, levels[1:]) if y > x + 1})
    if skips: issues.append('heading skips ' + ','.join(skips))
    noalt = [m for m in re.findall(r'<img\b[^>]*>', body, re.I) if not re.search(r'\salt\s*=', m, re.I)]
    if noalt: issues.append(f'{len(noalt)} img without alt')
    types = []
    for block in re.findall(r'<script\b[^>]*type\s*=\s*["\']application/ld\+json["\'][^>]*>(.*?)</script>', h, re.S | re.I):
        try:
            types += ld_types(block)
        except ValueError as e:
            issues.append(f'JSON-LD does not parse ({str(e)[:60]})')
    if not noindex and not types: issues.append('no structured data')
    failed += bool(issues)
    rows.append((name, types, issues))

for name, types, issues in rows:
    print(('FAIL ' if issues else 'ok   ') + name[-70:].ljust(70) + (' | ' + '; '.join(issues) if issues else '') + (f'  [{", ".join(types)}]' if a.types else ''))
for t, names in titles.items():
    if t and len(names) > 1:
        print(f'FAIL duplicate title "{t}": {", ".join(names)}'); failed += 1
if not rows:
    print('FAIL nothing was checked'); sys.exit(1)
print(f'\n{len(rows)} pages, {failed} problem(s)')
sys.exit(1 if failed else 0)
