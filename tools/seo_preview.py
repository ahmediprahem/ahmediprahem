"""Local preview only. Serve the marketing directory on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1] / 'landing'


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header('X-Robots-Tag', 'noindex, nofollow, noarchive')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Security-Policy', "connect-src 'none'; script-src 'self' 'unsafe-inline'")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404)

    def send_head(self):
        path = urlsplit(self.path).path
        target = Path(self.translate_path(path)).resolve()
        if not target.is_relative_to(ROOT) or target.name in ('wrangler.toml', '_headers'):
            self.send_error(404)
            return
        if target == ROOT / 'robots.txt':
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain')
            self.end_headers()
            if self.command != 'HEAD':
                self.wfile.write(b'User-agent: *\nDisallow: /\n')
            return
        return super().send_head()


if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', 8787), Preview).serve_forever()
