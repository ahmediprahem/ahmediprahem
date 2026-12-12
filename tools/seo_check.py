"""Offline regression checks for the static marketing site. Python 3.10+."""
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1] / 'landing'
SITE = 'https://www.zenhapro.com'


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.source = path.read_text(encoding='utf-8')
        self.feed(self.source)
        self.close()

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def elements(self, name):
        return [a for t, a in self.tags if t == name]


def check():
    urls = [e.text for e in ElementTree.parse(ROOT / 'sitemap.xml').iterfind('.//{*}loc')]
    pages = {SITE + '/' + p.relative_to(ROOT).as_posix()[:-len('index.html')]: Page(p)
             for p in ROOT.rglob('index.html')}
    assert len(urls) == len(set(urls)) and set(urls) == set(pages)
    titles, descriptions = set(), set()
    for url, page in pages.items():
        assert [a['href'] for a in page.elements('link') if a.get('rel') == 'canonical'] == [url], url
        assert len(page.elements('h1')) == 1 and all('alt' in a for a in page.elements('img')), url
        levels = [int(t[1]) for t, _ in page.tags if re.fullmatch('h[1-6]', t)]
        assert all(b <= a + 1 for a, b in zip([0] + levels, levels)), url
        title, = re.findall(r'<title>(.*?)</title>', page.source, re.S)
        desc, = [a['content'] for a in page.elements('meta') if a.get('name') == 'description']
        assert title.strip() and desc.strip() and title not in titles and desc not in descriptions, url
        titles.add(title)
        descriptions.add(desc)
        assert all('noindex' not in a.get('content', '').lower() for a in page.elements('meta')
                   if a.get('name') == 'robots'), url
        blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', page.source, re.S)
        assert blocks and all(json.loads(s) for s in blocks), url
        tracked = [a for a in page.elements('script') if a.get('src') == '/marketing-analytics.js']
        assert len(tracked) == int(urlsplit(url).path in ('/', '/about/', '/dietitian-software/')), url
        for _, attr in page.tags:
            for key in ('src', 'poster', 'data-img', 'data-src'):
                if key in attr:
                    asset = urlsplit(urljoin(url, attr[key]))
                    if asset.netloc == urlsplit(SITE).netloc:
                        assert (ROOT / asset.path.lstrip('/')).is_file(), (url, asset.path)
        for a in page.elements('a'):
            target = urlsplit(urljoin(url, a.get('href', '')))
            if target.netloc != urlsplit(SITE).netloc:
                continue
            if '.' in target.path:
                assert (ROOT / target.path.lstrip('/')).is_file(), target.path
                continue
            dst = SITE + target.path
            assert dst in pages, (url, dst)
            assert not target.fragment or any(attr.get('id') == target.fragment
                                              for _, attr in pages[dst].tags), (url, target)
    print(len(pages), 'marketing pages passed')


if __name__ == '__main__':
    check()
