"""Offline checks for the unapproved marketing release. No remote operations."""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

from seo_check import Page, ROOT, SITE


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def inspect(root):
    def read(name):
        return (root / name).read_text(encoding='utf-8')

    robots = RobotFileParser()
    robots.parse(read('robots.txt').splitlines())
    require(SITE + '/sitemap.xml' in (robots.site_maps() or []), 'Missing sitemap directive')
    require({'wrangler.toml', 'DEPLOY_AR.md', '.assetsignore', '.wrangler'}
            <= set(read('.assetsignore').splitlines()), 'Review asset exclusions')
    key = '5f5ad55db15b49afa11dfc364d1d66b2'
    require(read(key + '.txt').strip() == key, 'IndexNow verification file mismatch')
    require(re.search(r'^\s*const approved = false;$', read('marketing-analytics.js'), re.M),
            'Tracking gate changed: review GA4 and GTM before activation')
    require(any(a.get('name') == 'robots' and 'noindex' in a.get('content', '')
                for a in Page(root / '404.html').elements('meta')), '404 lacks noindex')
    assets = set()

    def asset(url, value):
        target = urlsplit(urljoin(url, value))
        if target.netloc == urlsplit(SITE).netloc:
            path = (root / unquote(target.path).lstrip('/')).resolve()
            require(path.is_relative_to(root) and path.is_file() and path.stat().st_size,
                    f'{url} missing or empty asset {target.path}')
            assets.add(path)

    for icon in json.loads(read('site.webmanifest'))['icons']:
        asset(SITE + '/', icon['src'])
    listed = set(re.findall(r'\((https://www\.zenhapro\.com/[^)]*)\)', read('llms.txt')))
    urls = [e.text for e in ElementTree.parse(root / 'sitemap.xml').iterfind('.//{*}loc')]
    require(urls and set(urls) <= listed, f'Missing in llms.txt: {set(urls) - listed}')
    for url in urls:
        require(url.startswith(SITE + '/') and robots.can_fetch('*', url), f'Check robots: {url}')
    for path in root.rglob('*.html'):
        url = SITE + '/' + path.relative_to(root).as_posix()
        page = Page(path)
        require('review-prices' not in page.source and 'Zenha-Plans-Review' not in url,
                f'Private pricing preview in {url}')
        require(not re.search(r'googletagmanager\.com|clarity\.ms|google-analytics\.com|'
                              r'static\.cloudflareinsights\.com', page.source, re.I),
                f'Review direct tracker reference in {url}')
        for a in page.elements('link'):
            if set(a.get('rel', '').split()) & {'preload', 'icon', 'manifest', 'stylesheet', 'apple-touch-icon'}:
                asset(url, a['href'])
        for a in page.elements('meta'):
            if a.get('property') == 'og:image' or a.get('name') == 'twitter:image':
                asset(url, a['content'])
        for ref in re.findall(r'''url\(\s*['"]?([^'"\s)]+)''', page.source):
            if not ref.startswith(('#', 'data:', 'var(')):
                asset(url, ref)
    print(f'OK: {len(urls)} sitemap URLs, {len(assets)} distinct supporting assets, release guards')


def hashes(root):
    return {p.relative_to(root): hashlib.sha256(p.read_bytes()).digest()
            for p in root.rglob('*') if p.is_file()}


def rehearse(base, candidate):
    with tempfile.TemporaryDirectory() as folder:
        work = Path(folder)
        for src, name in ((base, 'base'), (candidate, 'candidate')):
            require(src.is_dir() and (src / 'index.html').is_file(), f'Invalid site: {src}')
            require(not any(p.is_symlink() for p in src.rglob('*')), 'Use plain site copies')
            shutil.copytree(src, work / name, ignore=shutil.ignore_patterns('.wrangler', '.git'))
        old, new = hashes(work / 'base'), hashes(work / 'candidate')
        stage = work / 'stage'
        shutil.copytree(work / 'base', stage)
        diff = subprocess.run(['git', 'diff', '--no-index', '--no-ext-diff', '--no-textconv',
                               '--binary', '--no-renames', 'base', 'candidate'], cwd=work, stdout=subprocess.PIPE)
        require(diff.returncode == 1 and diff.stdout, 'Expected a nonempty marketing diff')
        for flags, expected in (([], new), (['--reverse'], old)):
            for mode in (['--check'], []):
                subprocess.run(['git', 'apply', '-p2', '--whitespace=nowarn', *flags, *mode],
                               cwd=stage, input=diff.stdout, check=True)
            require(hashes(stage) == expected, f'Content mismatch {flags}')
        print('OK: apply and reverse, SHA-256 verified.',
              sum(old[k] != new[k] for k in old.keys() & new.keys()), 'modified,',
              len(new.keys() - old.keys()), 'added,', len(old.keys() - new.keys()), 'deleted')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--baseline', type=Path, help='Separate landing directory from the target revision')
    args = parser.parse_args()
    inspect(ROOT.resolve())
    if args.baseline:
        rehearse(args.baseline.resolve(), ROOT.resolve())
