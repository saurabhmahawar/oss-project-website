"""Test server for the fixtures: serves tests/fixtures, plus /old (301 to /good.html), /pages.xml (a sitemap built
for the current port, listing a good page, a redirect and a 404) and /big.zip (claims 300 MB; streams slowly on GET).
Usage: python3 server.py PORT"""
import http.server, sys, time
from pathlib import Path

ROOT, PORT = Path(__file__).resolve().parent / 'fixtures', int(sys.argv[1])
BASE = f'http://127.0.0.1:{PORT}'

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def log_message(self, *a): pass
    def _special(self, body):
        if self.path == '/old':
            self.send_response(301); self.send_header('Location', '/good.html'); self.end_headers(); return True
        if self.path == '/pages.xml':
            xml = (f'<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{BASE}/good.html</loc></url>'
                   f'<url><loc>{BASE}/old</loc></url><url><loc>{BASE}/missing-page.html</loc></url></urlset>').encode()
            self.send_response(200); self.send_header('Content-Type', 'application/xml'); self.send_header('Content-Length', str(len(xml))); self.end_headers()
            if body: self.wfile.write(xml)
            return True
        if self.path == '/big.zip':
            self.send_response(200); self.send_header('Content-Type', 'application/zip'); self.send_header('Content-Length', str(300 * 1024 * 1024)); self.end_headers()
            if body:
                try:
                    for _ in range(300): self.wfile.write(b'\0' * 1024 * 1024); time.sleep(0.05)
                except (BrokenPipeError, ConnectionResetError): pass
            return True
        return False
    def do_GET(self):
        if not self._special(True): super().do_GET()
    def do_HEAD(self):
        if not self._special(False): super().do_HEAD()

http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
