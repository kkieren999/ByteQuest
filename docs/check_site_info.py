"""Check information-page links and fragment targets without a web server."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://kkieren999.github.io/ByteQuest/'
INFO = ('privacy/', 'terms/', 'accessibility/')
PAGES = ('', 'educators/', 'partnerships/', *INFO)


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links = []
        self.targets = set()
        self.footer = False
        self.navigation = set()
        self.feed((ROOT / path / 'index.html').read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'footer':
            self.footer = True
        if 'id' in attrs:
            assert attrs['id'] not in self.targets, attrs['id']
            self.targets.add(attrs['id'])
        if tag == 'a':
            self.links.append(attrs['href'])
            if self.footer:
                self.navigation.add(attrs['href'])

    def handle_endtag(self, tag):
        if tag == 'footer':
            self.footer = False


pages = {path: Page(path) for path in PAGES}
for path, page in pages.items():
    nav = {urljoin(BASE + path, href) for href in page.navigation}
    assert all(BASE + slug in nav for slug in INFO), path
    assert BASE + 'educators/#school-review' in nav, path
    for href in page.links:
        target = urljoin(BASE + path, href)
        if not target.startswith(BASE):
            assert target.startswith('https://'), href
            continue
        url = urlsplit(target[len(BASE):])
        item = ROOT / url.path
        assert (item / 'index.html').is_file() if url.path.endswith('/') or not url.path else item.is_file(), href
        if url.fragment and url.path in pages:
            assert url.fragment in pages[url.path].targets, (path, href)

for slug in INFO:
    source = (ROOT / slug / 'index.html').read_text(encoding='utf-8')
    assert 'datetime=' in source and 'id="main"' in source
    assert BASE + slug in (ROOT / 'learn/dashboard.js').read_text(encoding='utf-8')
print('Verified all six public pages, local links, school checklist and dashboard policy links.')
