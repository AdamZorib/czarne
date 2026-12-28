#!/usr/bin/env python3
"""Kontrola plików portalu. Opcjonalnie sprawdza kotwice w 150 kopiach i 2 lokalnych stronach."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
from collections import Counter
import argparse, datetime, json, re
from lxml import html
from indeks import ROOT, PAGES, PLACES, NAMES, ERAS, read_page


def check(ok, label):
    if not ok:
        raise ValueError(f'Niepoprawne dane lub brak pliku. {label}')


def verify(cache=None):
    raw = (ROOT / 'indeks.js').read_text(encoding='utf-8').strip()
    check(raw.startswith('window.KRONIKI=') and raw.endswith(';'), 'indeks.js')
    data = json.loads(raw.split('=', 1)[1][:-1])
    datetime.date.fromisoformat(data['updated'])
    start = json.loads((ROOT / 'indeks-start.js').read_text(encoding='utf-8').strip().split('=', 1)[1][:-1])
    check(start == dict(data, rows=[r[:4] for r in data['rows']]), 'indeks-start.js nie pasuje do indeks.js')
    page = html.fromstring((ROOT / 'index.html').read_text(encoding='utf-8'))
    ids = page.xpath('//*[@id]/@id')
    check(len(set(ids)) == len(ids), 'powtórzone identyfikatory HTML')
    places = data['places']
    check([v['id'] for v in places] == PLACES, 'lista miejscowości')
    check([v['name'] for v in places] == NAMES, 'pisownia miejscowości')
    targets = {}
    if cache:
        for i, slug in enumerate(PLACES):
            for book in (False, True):
                doc = read_page((slug, book, cache))
                targets[i, book] = set(doc.xpath('//*[@id]/@id'))

    def anchor(i, book, key):
        check(i in range(len(places)), i)
        if cache and key:
            check(key in targets[i, book], f'{PLACES[i]} #{key}')

    dates = data['dates']
    check(len(dates) > 0 and [d[0] for d in dates] == sorted(d[0] for d in dates), 'kolejność lat')
    for year, i, title, caption, key in dates:
        check(title and caption and key and (str(year) in title or ERAS.get(title) == year), (year, title))
        anchor(i, False, key)
    rows = data['rows']
    seen = set()
    for i, tag, key, title, desc in rows:
        check(tag in ('w', 'd', 'o', 'k', 'z', 'p') and title and desc and (key or tag == 'w'), title)
        record = (i, tag, key, title if tag == 'p' else '')
        check(record not in seen, f'powtórzona zakładka {record}')
        seen.add(record)
        anchor(i, tag=='o' or (tag=='p' and PLACES[i] in ('czarne','gwiezdzin')), key)
    files = ['.nojekyll', 'assets/gwiezdzin-2269.webp', 'assets/sasiedzi.webp', 'assets/sasiedzi-male.webp', 'assets/mapa-debrzno.webp', 'assets/mapa-debrzno-male.webp', 'assets/mapa-czluchow.webp', 'assets/mapa-czluchow-male.webp', 'assets/arkusze.webp', 'assets/udostepnij.jpg']
    css = (ROOT / 'portal.css').read_text(encoding='utf-8')
    files.extend(re.findall(r'url\((assets/[^)]+)\)', css))
    links = set(page.xpath('//a/@href'))
    for i, village in enumerate(places):
        slug = village['id']
        check(0 < village['x'] < 1260 and 0 < village['y'] < 859, 'mapa ' + slug)
        check(Counter(r[1] for r in rows if r[0] == i) == village['counts'], 'liczniki ' + slug)
        for end in ('', 'opowiesc.html', '#czytelnia'):
            path = PAGES + slug + '/' + end
            if slug == 'czarne':
                path = 'miasto/' + ('' if end == 'opowiesc.html' else 'index.html') + end
            check(path in links, path)
        check(page.xpath('//*[@data-fav=$k]', k=f'w-{i}'), 'zakładka ' + slug)
        files.append('assets/' + slug + ('.png' if slug=='czarne' else '.webp'))
    for dest in page.xpath('//@href | //@src'):
        ref = urlsplit(dest)
        if dest.startswith(PAGES) and dest in links:
            slug, subpage = ref.path.strip('/').split('/')[0], ref.path.endswith('/opowiesc.html')
            anchor(PLACES.index(slug), subpage, unquote(ref.fragment))
        elif not ref.scheme and not ref.netloc:
            if ref.path:
                files.append(ref.path)
            elif ref.fragment:
                check(unquote(ref.fragment) in ids, dest)
    # Sprawdź również lokalne dokumenty, skany i odsyłacze między rozdziałami.
    pages = {f.resolve(): html.fromstring(f.read_text(encoding='utf-8')) for f in ROOT.rglob('*.html') if f.parent.name != 'narzedzia' and not f.name.startswith('_')}
    anchors = {}
    for path, doc in pages.items():
        labels = doc.xpath('//*[@id]/@id')
        check(len(labels)==len(set(labels)), f'powtórzone id w {path.name}')
        anchors[path] = set(labels)
    for path, doc in pages.items():
        for dest in doc.xpath('//@href | //@src'):
            ref = urlsplit(dest)
            if ref.scheme or ref.netloc:
                continue
            linked = (path.parent / unquote(ref.path)).resolve() if ref.path else path
            check(linked.is_file(), f'{path.name} → {dest}')
            # #szukaj obsługuje portal.js, nie ma takiego elementu na stronie
            if ref.fragment and linked in anchors and ref.fragment.split('?')[0] != 'szukaj':
                check(unquote(ref.fragment) in anchors[linked], f'{path.name} → {dest}')
    # Adresy zestawień w wyszukiwarce powstają w portal.js, więc nie ma ich w HTML.
    script = (ROOT / 'portal.js').read_text(encoding='utf-8')
    cross = re.findall(r"^\s*\['([^']+)','", script[script.index('const crossPages=['):script.index('\n];', script.index('const crossPages=['))], re.M)
    check(len(cross) > 100 and len(cross) == len(set(cross)), 'lista crossPages w portal.js')
    for dest in cross:
        ref = urlsplit(dest)
        linked = (ROOT / unquote(ref.path)).resolve()
        check(linked in anchors, f'portal.js crossPages → {dest}')
        check(not ref.fragment or unquote(ref.fragment) in anchors[linked], f'portal.js crossPages → {dest}')
    # Liczba skanów w kronice miasta ma się zgadzać z galerią.
    town = (ROOT / 'miasto' / 'index.html').read_text(encoding='utf-8')
    count = len(re.findall(r'data-scan\b', town[town.index('id="czytelnia"'):]))
    check([int(n) for n in re.findall(r'(\d+) skan(?:y|ów)?</(?:a|div)>', town)] == [count] * 2, f'liczba skanów w miasto/index.html, w galerii {count}')
    for name in set(files):
        path = ROOT / name
        check(path.is_file() and path.stat().st_size, name)
    print(f"OK • {data['updated']} • {len(places)} miejscowości • {len(rows)} wpisów • {len(dates)} dat")
    if cache:
        print(f'Sprawdzono odnośniki w kopiach {len(targets)} stron.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, help='Katalog kopii slug.html oraz slug-o.html')
    verify(parser.parse_args().cache)
