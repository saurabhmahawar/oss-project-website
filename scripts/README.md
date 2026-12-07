# The checking tools

Six small tools that check a website the way a careful reviewer would. Run them on your design files, a local copy of the site, or a staging site.

**You need:** Node.js 22 or newer, Python 3.8 or newer, and Google Chrome or Chromium. Nothing else to install.

| Tool | What it tells you |
|---|---|
| `check-screens.mjs` | Whether pages look right on 13 screen sizes, from a small phone to a big monitor: nothing sticking out, no sideways scrolling, no tiny text, buttons big enough to tap |
| `compare-pages.mjs` | Whether the built page has the same structure as the approved design |
| `check-seo.py` | Whether each page has what search engines and AI assistants need: title, description, sharing image, headings, image descriptions, structured data |
| `check-links.py` | Broken links and images anywhere on the site |
| `check-speed.mjs` | How heavy and fast a page is on a typical phone |
| `check-topics.py` | Which topics your pages cover, and which they miss |

## Examples

```sh
# 13 screen sizes (--skip: things allowed to scroll sideways, like a carousel)
node scripts/check-screens.mjs index.html https://staging.example.org/blog/ --skip ".carousel"

# the built page vs its design (it compares structure; also compare the looks yourself)
node scripts/compare-pages.mjs design/events.html https://staging.example.org/events/

# search basics for every page in the sitemap
python3 scripts/check-seo.py --sitemap https://staging.example.org/wp-sitemap.xml

# broken links across the site (--list also prints every page found)
python3 scripts/check-links.py https://staging.example.org/ --list

# page weight and speed on a phone, with limits that fail the check
node scripts/check-speed.mjs https://staging.example.org/ --budget-kb 1500 --budget-lcp 2500

# topic coverage (topics.json: {"kubernetes": "kubernetes|k8s", ...})
python3 scripts/check-topics.py topics.json https://staging.example.org/
```

## Good to know

- **Results:** each tool prints `ok` or `FAIL` with the reason.
- **Exit codes:** 0 means all good, 1 means problems were found (or a page couldn't be checked), and 2 means the command was typed wrong. So you can run the tools in CI on every pull request.
  - `check-speed` only fails on the limits you set.
- **Chrome not found?** Set `CHROME_PATH` to it. Running in a container as root? Set `CHROME_FLAGS="--no-sandbox"`.
- **Local site with its own hostname?** Add `--host-map mysite.local=127.0.0.1` to the Node tools.
- **Changed a tool?** Run `tests/run.sh`, which checks every tool against pages with planted problems.
