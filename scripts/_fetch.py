"""Shared helpers for the Python checks: fetch pages, probe links and read sitemaps (standard library only)."""
import html, re, sys, urllib.error, urllib.parse, urllib.request
from pathlib import Path

UA = 'oss-website-checks/1.1'
PAGE_LIMIT = 5 * 1024 * 1024  # never read more than 5 MB of one page


def _decode(raw, headers):
    charset = headers.get_content_charset() if headers else None
    if not charset:
        m = re.search(rb'<meta[^>]+charset=["\']?([\w-]+)', raw[:2048], re.I)
        charset = m.group(1).decode() if m else 'utf-8'
    try:
        return raw.decode(charset, 'replace')
    except LookupError:
        return raw.decode('utf-8', 'replace')


def fetch(url, timeout=20):
    """GET a page. Returns (status, final_url, text); status 0 means the request failed (DNS, refused, timeout)."""
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'text/html,application/xml;q=0.9,*/*;q=0.8'})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.geturl(), _decode(r.read(PAGE_LIMIT), r.headers)
    except urllib.error.HTTPError as e:
        return e.code, url, _decode(e.read(PAGE_LIMIT), e.headers)
    except Exception as e:
        return 0, url, str(e)


def probe(url, timeout=15):
    """Check that a URL answers, without downloading it: HEAD, then a one-byte GET if HEAD isn't allowed.
    Returns (status, final_url)."""
    for method, extra in (('HEAD', {}), ('GET', {'Range': 'bytes=0-0'})):
        req = urllib.request.Request(url, method=method, headers={'User-Agent': UA, **extra})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                r.read(1)
                return r.status, r.geturl()
        except urllib.error.HTTPError as e:
            if method == 'HEAD' and e.code in (400, 403, 405, 501):
                continue  # some servers refuse HEAD; try a tiny GET
            return e.code, url
        except Exception:
            if method == 'HEAD':
                continue
            return 0, url
    return 0, url


def sitemap_urls(url, limit=1000):
    """All page URLs in a sitemap or sitemap index (nested sitemaps followed). Exits 1 if the sitemap can't be read."""
    seen, out, queue = set(), [], [url]
    while queue:
        u = queue.pop(0)
        if u in seen:
            continue
        seen.add(u)
        status, _, xml = fetch(u)
        if status != 200:
            print(f'FAIL sitemap {u} returned {status or "no response"}', file=sys.stderr)
            if u == url:
                sys.exit(1)
            continue
        locs = [urllib.parse.urljoin(u, html.unescape(x)) for x in re.findall(r'<loc>\s*([^<\s]+)\s*</loc>', xml)]
        (queue if '<sitemapindex' in xml else out).extend(locs)
    if len(out) > limit:
        print(f'warning: the sitemap lists {len(out)} URLs; checking the first {limit}', file=sys.stderr)
    return out[:limit]


def pages(targets, sitemap=None):
    """Yield (name, status, final_url, html, from_sitemap) for each URL, file, or folder of .html files (recursive),
    then each sitemap URL. Duplicates are skipped."""
    seen = set()
    items = [(t, False) for t in targets] + [(u, True) for u in (sitemap_urls(sitemap) if sitemap else [])]
    for t, from_sitemap in items:
        if re.match(r'https?://', t):
            if t in seen:
                continue
            seen.add(t)
            status, final, text = fetch(t)
            yield t, status, final, text, from_sitemap
        else:
            p = Path(t)
            if not p.exists():
                print(f'FAIL {t}: no such file or folder', file=sys.stderr)
                sys.exit(2)
            for f in (sorted(p.rglob('*.html')) if p.is_dir() else [p]):
                if str(f) in seen:
                    continue
                seen.add(str(f))
                yield str(f), 200, str(f), f.read_text(encoding='utf-8', errors='replace'), False
