"""Check public pathways, local resources and fragment targets without a server."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://kkieren999.github.io/ByteQuest/'
INFO = ('privacy/', 'terms/', 'accessibility/')
PAGES = ('', 'schools/', 'educators/', 'partnerships/', *INFO)


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links = []
        self.targets = set()
        self.footer = False
        self.header = False
        self.main_links = set()
        self.navigation = set()
        self.feed((ROOT / path / 'index.html').read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'footer':
            self.footer = True
        if tag == 'header':
            self.header = True
        if tag == 'img':
            assert 'alt' in attrs, attrs
        if tag in ('img', 'script') and 'src' in attrs:
            self.links.append(attrs['src'])
        if tag == 'link' and 'href' in attrs:
            self.links.append(attrs['href'])
        if 'id' in attrs:
            assert attrs['id'] not in self.targets, attrs['id']
            self.targets.add(attrs['id'])
        if tag == 'a':
            self.links.append(attrs['href'])
            if self.header:
                self.main_links.add(attrs['href'])
            if self.footer:
                self.navigation.add(attrs['href'])

    def handle_endtag(self, tag):
        if tag == 'footer':
            self.footer = False
        if tag == 'header':
            self.header = False


pages = {path: Page(path) for path in PAGES}
for path, page in pages.items():
    main_links = {urljoin(BASE + path, href) for href in page.main_links}
    assert all(BASE + slug in main_links for slug in ('#learn', 'learn/', 'schools/')), path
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

assert {'learn', 'pathways'} <= pages[''].targets
assert {'units', 'included', 'year-7', 'year-8', 'year-10'} <= pages['schools/'].targets
assert 'ByteQuest-Schools-Overview.pdf' in pages['schools/'].links
assert (ROOT / 'schools/ByteQuest-Schools-Overview.pdf').read_bytes().startswith(b'%PDF-')
for slug in INFO:
    source = (ROOT / slug / 'index.html').read_text(encoding='utf-8')
    assert 'datetime=' in source and 'id="main"' in source
    assert BASE + slug in (ROOT / 'learn/dashboard.js').read_text(encoding='utf-8')
print(f'Verified {len(pages)} public pages, navigation, local resources, school checklist and dashboard policy links.')
