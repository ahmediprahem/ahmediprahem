"""Build a private, offline visual test outside landing. No dependencies."""
import base64
import json
import mimetypes
import re
import sys
from pathlib import Path
from xml.etree import ElementTree

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent / 'landing'
SITE = 'https://www.zenhapro.com'
ASSET = re.compile(r'(?:\b(?:src|poster|data-img)="|url\()/?((?:img|fonts)/[\w./-]+)')


def build(output):
    if output.resolve().is_relative_to(ROOT) or output.suffix != '.html':
        raise ValueError('Choose an HTML file outside landing')
    pages, assets = {}, {}
    for loc in ElementTree.parse(ROOT / 'sitemap.xml').iterfind('.//{*}loc'):
        path = loc.text.removeprefix(SITE)
        page = (ROOT / path.strip('/') / 'index.html').read_text(encoding='utf-8')
        page = re.sub(r'<link\b[^>]*>', '', page)
        page = page.replace('<script src="/marketing-analytics.js" defer></script>', '')
        page = page.replace('content="index, follow, max-image-preview:large"', 'content="noindex,nofollow"')
        assert 'marketing-analytics.js' not in page
        for name in sorted(set(ASSET.findall(page))):
            if name in assets:
                continue
            source = (ROOT / name).resolve()
            assert source.is_relative_to(ROOT)
            mime = {'woff2': 'font/woff2', 'webp': 'image/webp'}.get(
                name.split('.')[-1], mimetypes.guess_type(name)[0])
            if not mime:
                raise ValueError(name)
            assets[name] = 'data:' + mime + ';base64,' + base64.b64encode(source.read_bytes()).decode()
        pages[path] = [re.search(r'<title>(.*?)</title>', page)[1], page]
    payload = json.dumps([pages, assets], ensure_ascii=False).replace('<', r'\u003c')
    template = (TOOLS / 'seo_visual.html').read_text(encoding='utf-8')
    output.write_text(template.replace('/*PAYLOAD*/null', payload), encoding='utf-8')
    print(len(pages), 'pages,', len(assets), 'embedded resources')


if __name__ == '__main__':
    build(Path(sys.argv[1] if len(sys.argv) > 1 else 'Zenha-Visual-Test.html'))
