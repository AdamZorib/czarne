#!/usr/bin/env python3
"""Tworzy nazwiska.html z indeks.js i listy narzedzia/nazwiska.txt. Python 3.10+, bez dodatków."""
from pathlib import Path
from urllib.parse import quote
import html, json, re, sys
ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://adamzorib.github.io/'
END = r'(?:a|owi|u|em|ie|e|ów|owie|owej|ową|ami|om|ach|i|y|iego|iemu|im|ich|ą|iej|s|in)?'
SHORT = r'(?:\b(?:dr|m\.in|ok|ur|zm|Christ|Mich|Franc|Fr|ks|St|nr|s|v|np|von|r|w|J|P|H|C|G|A|M|E|L|W|S|F|K|D|T|B|Str|Kr|dawn|por|kpt|tzw|im|ha)\.)$'

def fold(s):
    s = s.lower().translate(str.maketrans({'ł':'l','ß':'ss','ä':'a','ö':'o','ü':'u','ó':'o','ą':'a','ę':'e','ś':'s','ć':'c','ń':'n','ż':'z','ź':'z','é':'e'}))
    return re.sub(r'\s+', ' ', s)

def sentences(text):
    out = []
    for part in re.split(r'(?<=[.?!”])\s+(?=[A-ZŁŻŚĆ„0-9])', text):
        if out and re.search(SHORT, out[-1]): out[-1] += ' ' + part
        else: out.append(part)
    return out

# Zdanie wyjęte z rozdziału nie może zaczynać się od „Rok później”, bo nie wiadomo, później od czego
RELATIVE = re.compile(r'(?:(?:\w+ )?\w+ (?:lata|lat|miesiące|miesięcy|dni|tygodnie|tygodni) (?:później|wcześniej)|(?:Rok|Miesiąc|Tydzień|Pół wieku) (?:później|wcześniej|po)\b|W tym samym|Tego samego|W następnym|Wtedy\b|Potem\b)')

def pick(text, rx):
    parts = sentences(text)
    hits = [i for i, s in enumerate(parts) if rx.search(s)]
    if not hits: return parts[0]
    i = next((i for i in hits if not RELATIVE.match(parts[i])), hits[0])
    return parts[i - 1] + ' ' + parts[i] if i and RELATIVE.match(parts[i]) else parts[i]

def cut(s, m, limit=190):
    if len(s) <= limit: return s
    a = max(0, m.start() - 90)
    if a: a = s.find(' ', a) + 1
    b = min(len(s), a + limit)
    if b < len(s): b = s.rfind(' ', a, b)
    return ('… ' if a else '') + s[a:b].rstrip(' ,;') + (' …' if b < len(s) else '')

def entries():
    for line in (ROOT / 'narzedzia/nazwiska.txt').read_text(encoding='utf-8').splitlines():
        if not line.strip() or line.startswith('#'): continue
        body, _, note = line.partition(' # ')
        body, *skip = body.split(' !')
        name, *forms = body.strip().split('|')
        yield name, forms or [name], [s.strip() for s in skip], note.strip()

def main():
    data = json.loads((ROOT / 'indeks.js').read_text(encoding='utf-8').split('=', 1)[1].strip()[:-1])
    places = data['places']
    def link(i, kind, anchor):
        slug = places[i]['id']
        story = kind == 'p' and slug in ('czarne','gwiezdzin')
        root = 'miasto/' + ('opowiesc.html' if story else 'index.html') if slug == 'czarne' else BASE + slug + '/' + ('opowiesc.html' if story else '')
        return root + ('#' + quote(anchor) if anchor else '')
    e = html.escape
    many, single, missing = [], [], []
    for name, forms, skip, note in entries():
        rx = re.compile(r'(?<![\w-])(?:' + '|'.join(map(re.escape, forms)) + ')' + END + r'(?!\w)')
        by = {}
        for i, kind, anchor, title, text in data['rows']:
            p = places[i]
            if kind not in 'kp' or p['name'] in skip or f"{p['id']}:{anchor}" in skip: continue
            m = rx.search(text) if kind == 'k' else rx.search(title)
            if kind == 'k' and not m and rx.search(title): m = re.match('', text)
            if m: by.setdefault(i, []).append((kind, anchor, title, text, len(rx.findall(text))))
        if not by: missing.append(name); continue
        blocks = []
        for i in sorted(by, key=lambda i: fold(places[i]['name'])):
            hits = by[i]
            chapters = [h for h in hits if h[0] == 'k']
            if chapters:
                # Najpierw rozdział, w którym nazwisko pada najczęściej
                best = max(chapters, key=lambda h: (h[4], ))
                part = pick(best[3], rx)
                quote_ = cut(part, rx.search(part) or re.match('', part))
            else:
                best = hits[0]; quote_ = best[2].rstrip('.') + '. ' + best[3]
            others = [h for h in chapters if h is not best][:3]
            blocks.append((i, best, quote_, others))
        folded = e(fold(' '.join([name] + forms)))
        if len(blocks) > 1:
            rows = ''.join(
                f'<li><a class="place" href="{e(link(i, b[0], b[1]))}">{e(places[i]["name"])}</a><p>{e(q)}</p>'
                + (f'<p class="more">Także: ' + ' · '.join(f'<a href="{e(link(i, h[0], h[1]))}">{e(h[2])}</a>' for h in o) + '</p>' if o else '')
                + '</li>' for i, b, q, o in blocks)
            many.append((fold(name), f'<article class="surname" data-n="{folded}"><h3>{e(name)}</h3>' + (f'<p class="note">{e(note)}</p>' if note else '') + f'<ul>{rows}</ul></article>'))
        else:
            i, b, q, o = blocks[0]
            single.append((fold(name), f'<li data-n="{folded}"><a href="{e(link(i, b[0], b[1]))}"><b>{e(name)}</b><span>{e(places[i]["name"])}</span></a><p>{e(q)}</p></li>'))
    many.sort(); single.sort()
    text = (ROOT / 'narzedzia/nazwiska-szablon.html').read_text(encoding='utf-8')
    for key, value in {'{{WIELE}}': '\n'.join(v for _, v in many), '{{JEDNA}}': '\n'.join(v for _, v in single),
                       '{{ILE_WIELE}}': str(len(many)), '{{ILE_JEDNA}}': str(len(single)), '{{ILE}}': str(len(many) + len(single)),
                       '{{DATA}}': '.'.join(reversed(data['updated'].split('-')))}.items():
        text = text.replace(key, value)
    (ROOT / 'nazwiska.html').write_text(text, encoding='utf-8')
    print(f'nazwiska.html • {len(many)} w kilku miejscowościach • {len(single)} w jednej')
    if missing: print('Bez trafień:', ', '.join(missing), file=sys.stderr)

if __name__ == '__main__':
    main()
