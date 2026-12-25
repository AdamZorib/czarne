#!/usr/bin/env python3
"""Pobieranie i sprawdzanie lokalnego indeksu 76 kronik. Python 3.10+ oraz lxml."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen, Request
from urllib.parse import unquote
from collections import Counter
import argparse, json, re, datetime
from lxml import html
ROOT = Path(__file__).resolve().parents[1]
PAGES = 'https://adamzorib.github.io/'
PLACES = 'biernatka bincze domislaw kijno krzemieniewo loza nadziejewo raciniewo sierpowo sokole wyczechy czarne olszanowo gwiezdzin'.split()
NAMES = 'Biernatka Bińcze Domisław Kijno Krzemieniewo Łoża Nadziejewo Raciniewo Sierpowo Sokole Wyczechy Czarne Olszanowo Gwieździn'.split()
# Pozycje rozpoznane na arkuszach (Gwieździn na osobnym wycinku 2269), w pikselach podglądu 1260 x 859
PINS = [(945,253),(1160,415),(599,483),(266,481),(469,786),(794,49),(449,138),(744,199),(327,581),(309,366),(623,107),(112,127),(1104,61),(432,472)]
# nowe:start (wpisuje portal_nowe.py)
NOWE = [('biskupnica', 'Biskupnica', 'Bischofswalde', 363, 290), ('barkowo', 'Barkowo', 'Barkenfelde', 867, 315), ('rzeczenica', 'Rzeczenica', 'Stegers', 615, 708), ('gockowo', 'Gockowo', 'Gotzkau', 545, 790), ('drzonowo', 'Drzonowo', 'Schönau', 246, 569), ('gwda-wielka', 'Gwda Wielka', 'Groß Küdde', 180, 751), ('gwda-mala', 'Gwda Mała', 'Klein Küdde', 206, 762), ('chrzastowo', 'Chrząstowo', 'Christfelde', 989, 262), ('grodzisko', 'Grodzisko', 'Rittersberg', 598, 797), ('uniechow', 'Uniechów', 'Heinrichswalde', 716, 391), ('strzeczona', 'Strzeczona', 'Stretzin', 959, 493), ('miedzyborz', 'Międzybórz', 'Wehnershof', 455, 665), ('ledyczek', 'Lędyczek', 'Landeck', 215, 695), ('cierznie', 'Cierznie', 'Peterswalde', 547, 523), ('pienieznica', 'Pieniężnica', 'Penkuhl', 403, 471), ('brensk', 'Breńsk', 'Brenzig', 509, 769), ('brzezie', 'Brzezie', 'Eickfier', 351, 522), ('krepsk', 'Krępsk', 'Kramsk', 374, 101), ('prusinowo', 'Prusinowo', 'Prützenwalde', 488, 709), ('rozwory', 'Rozwory', 'Rosenfelde', 606, 630), ('stolczno', 'Stołczno', 'Stolzenfelde', 464, 62), ('polnica', 'Polnica', 'Pollnitz', 1019, 724), ('slupia', 'Słupia', 'Steinborn', 511, 613), ('wierzchowo', 'Wierzchowo', 'Firchau', 879, 520), ('debnica', 'Dębnica', 'Damnitz', 722, 394), ('stare-gronowo', 'Stare Gronowo', 'Grunau', 779, 808), ('mosiny', 'Mosiny', 'Mossin', 661, 567), ('mysligoszcz', 'Myśligoszcz', 'Marienfelde', 564, 686), ('przechlewo', 'Przechlewo', 'Prechlau', 814, 604), ('bukowo', 'Bukowo', 'Buchholz', 783, 577), ('rychnowy', 'Rychnowy', 'Richnau', 906, 188), ('niezywiec', 'Nieżywięć', 'Niesewanz', 1080, 110), ('jeczniki', 'Jęczniki', 'Groß Jenznick', 908, 407), ('gledowo', 'Ględowo', 'Lichtenhagen', 836, 296), ('kielpin', 'Kiełpin', 'Woltersdorf', 813, 66), ('koczala', 'Koczała', 'Flötenstein', 548, 365), ('brzezno', 'Brzeźno', 'Deutsch Briesen', 1031, 251), ('koldowo', 'Kołdowo', 'Kaldau', 666, 191), ('sapolno', 'Sąpolno', 'Sampohl', 926, 593), ('czarnoszyce', 'Czarnoszyce', 'Bergelau', 1080, 741), ('pawlowko', 'Pawłówko', 'Pagelkau', 851, 755), ('starzno', 'Starzno', 'Starsen', 556, 200), ('lekinia', 'Łękinia', 'Lanken', 484, 362), ('nowe-gronowo', 'Nowe Gronowo', 'Neu Grunau', 681, 715), ('konarzyny', 'Konarzyny', 'Groß Konarczyn', 985, 554), ('sieroczyn', 'Sieroczyn', 'Buschwinkel', 589, 247), ('szczytno', 'Szczytno', 'Ziethen', 778, 674), ('skowarnki', 'Skowarnki', 'Schönwerder', 554, 396), ('pakotulsko', 'Pakotulsko', 'Pagdanzig', 733, 613), ('nowa-wies', 'Nowa Wieś', 'Neuguth', 882, 497), ('bielsko', 'Bielsko', 'Bölzig', 626, 444), ('pietrzykowo', 'Pietrzykowo', 'Groß Peterkau', 675, 158), ('czluchow', 'Człuchów', 'Schlochau', 716, 250), ('debrzno', 'Debrzno', 'Preußisch Friedland', 996, 682), ('bialy-bor', 'Biały Bór', 'Baldenburg', 226, 373), ('borowy-mlyn', 'Borowy Młyn', 'Heidemühl', 898, 207), ('zychce', 'Żychce', 'Sichts', 962, 498), ('dabrowa', 'Dąbrowa Człuchowska', 'Damerau', 870, 580), ('lakie', 'Łąkie', 'Lonken', 865, 62), ('rudniki', 'Rudniki', 'Eisenhammer', 693, 547), ('plonica', 'Płonica', 'Platendienst', 731, 490), ('brzezno-szlacheckie', 'Brzeźno Szlacheckie', 'Adlig Briesen', 802, 83)]
PLACES += [v[0] for v in NOWE]
NAMES += [v[1] for v in NOWE]
PINS += [v[3:] for v in NOWE]
DE = {v[0]: v[2] for v in NOWE}
# nowe:end
# Epoki bez roku w kalendariach. Liczba służy tylko do ustawienia kolejności na osi czasu.
ERAS = {'Połowa IX – połowa X w.': 850, 'X–XI wiek': 901, 'Około lub po 982': 982, 'XII – początek XIII w.': 1101, 'Wczesna epoka żelaza': -600, 'ok. 500 lat przed naszą erą': -500, 'XV wiek': 1401, 'ok. 1060': 1060, '1080': 1080}

def read_page(job):
    slug, story, cache = job
    if slug == 'czarne':
        raw = (ROOT / 'miasto' / ('opowiesc.html' if story else 'index.html')).read_bytes()
    elif cache:
        raw = (cache / (slug + ('-o' if story else '') + '.html')).read_bytes()
    else:
        address = PAGES + slug + '/' + ('opowiesc.html' if story else '')
        with urlopen(Request(address, headers={'User-Agent':'ZiemiaCzarne/1.0'}), timeout=55) as resp:
            raw = resp.read()
    root = html.fromstring(raw.decode('utf-8-sig'),parser=html.HTMLParser(huge_tree=True))
    for el in root.xpath('//script|//style|//sup|//noscript'):
        el.drop_tree()
    return root

def clean(el):
    return ' '.join(el.text_content().split()) if el is not None else ''

def first(el, path):
    return clean(next(iter(el.xpath(path)), None))

def build(cache):
    with ThreadPoolExecutor(max_workers=4) as pool:
        pages = list(pool.map(read_page, [(k,s,cache) for k in PLACES for s in (False,True)]))
    rows, dates, places = [], [], []
    for i,slug in enumerate(PLACES):
        page, book = pages[2*i:2*i+2]
        ids = [{el.get('id') for el in doc.xpath('//*[@id]')} for doc in (page,book)]
        def anchor(value, story=False):
            ident=unquote((value or '').lstrip('#'))
            if ident and ident not in ids[int(story)]:
                raise ValueError(f'Nieznany cel {slug} {story} {ident}')
            return ident
        def add(kind,link,title,content):
            a=anchor(link,kind=='o' or (kind=='p' and slug in ('czarne','gwiezdzin')))
            rows.append([i,kind,a,title,content])
        name=NAMES[i]
        old=DE.get(slug) or first(page,'//*[@class="former"]').replace('Dawniej ','').strip()
        chapter=first(book,'//*[@class="former"]')
        intro=first(page,'//*[@class="intro"]/p')
        if not old or not chapter or first(page,'//h1')!=name: raise ValueError(slug)
        x,y=PINS[i]
        place=dict(id=slug,name=name,de=old,x=x,y=y,story=chapter,intro=intro)
        places.append(place)
        add('w','',name+' · '+old,intro)
        for art in page.xpath('//article[@id]'):
            hd=first(art,'.//h2')
            keys={art.get('id'):[hd,[]]}
            current=art.get('id')
            for el in art.xpath('.//h3[@id]|.//p[not(ancestor::figure)]|.//blockquote[not(p)]|.//li[not(ancestor::figure)]|.//tr[td]'):
                if el.tag=='h3':
                    current=el.get('id')
                    keys[current]=[clean(el),[]]
                else:
                    t=clean(el) if el.tag!='tr' else ' · '.join(clean(v) for v in el)
                    # Krótkie pozycje listy, np. nazwiska, nie kończą się kropką. W wynikach oddziela je przecinek.
                    if t and el.tag=='li' and el.getnext() is not None and t[-1] not in '.,;:!?”': t+=','
                    if t: keys[current][1].append(t)
            for key, (title,pars) in keys.items():
                if not pars:
                    # Niektóre fragmenty kroniki składają się wyłącznie ze skanów.
                    node=art.xpath('.//h3[@id=$k]',k=key)
                    if node:
                        for el in node[0].itersiblings():
                            if el.tag=='h3':break
                            if el.tag=='figure':pars.append(first(el,'.//figcaption/strong'))
                if not pars:
                    pars=[first(art,'.//p')]
                add('k',key,title,' '.join(pars))
        for el in page.xpath('//*[@id="indeks"]//div[@class="people"]/a|//*[@id="osoby"]/following-sibling::ul[@class="idx"][1]/li'):
            n=first(el,'.//b')
            detail=first(el,'.//span')
            link=el.get('href') or next(iter(el.xpath('.//a/@href')),"#osoby")
            if not detail:detail=clean(el)[len(n):].strip(' –')
            add('p',link.split('#')[-1],n,detail)
        for el in page.xpath('//figure[@id][figcaption]'):
            t=first(el,'./figcaption/strong')
            add('d',el.get('id'),t,first(el,'./figcaption')[len(t):].strip())
        for el in page.xpath('//*[@id="zrodla"]//li[starts-with(@id,"ref-")]'):
            t=first(el,'.//a')
            add('z', el.get('id'),t,first(el,'.//label')+' · '+first(el,'.//p'))
        for el in book.xpath('//main//section[@id]'):
            title=first(el,'.//h2')
            add('o',el.get('id'),title,' '.join(clean(p) for p in el.xpath('./p[not(@class="dalej")]')))
        for el in page.xpath('//*[@id="kalendarium"]//div[@class="cal"]/div|//*[@id="kalendarium"]//tr[td]'):
            when = first(el,'./a|./th')
            desc = first(el,'./span|./td')
            target = el.xpath('./a/@href')
            found = re.search(r'(?:1[2-9]|20)\d\d',when)
            if not found and when not in ERAS: raise ValueError(f'Nieznana data {slug} {when}')
            yr = int(found[0]) if found else ERAS[when]
            dest=anchor(target[0] if target else 'kalendarium')
            dates.append([yr,i,when,desc,dest])
        counts=Counter(r[1] for r in rows if r[0]==i)
        n=sum(d[1]==i for d in dates)
        if any(not counts[t] for t in 'kpdoz') or n<10:
            raise ValueError(f'Brak części danych dla {slug} {counts} {n}')
        if counts['d']!=len(page.xpath('//figure')):raise ValueError('Niespójna czytelnia '+slug)
        place['counts']=dict(counts)
        print(f'{name:14} {n:3} dat, {counts["d"]:3} ilustracji, {counts["z"]:3} źródeł')
    months='I II III IV V VI VII VIII IX X XI XII'.split()
    def date_key(item):
        year,_,when,_,_=item
        match=re.match(r'^(?:(\d{1,2})(?:–\d{1,2})? )?([IVX]+)\b',when)
        if match and match[2] in months:
            return year,months.index(match[2])+1,int(match[1] or 0)
        return year,0,0
    dates.sort(key=date_key)
    print('Razem',len(dates),dict(Counter(r[1] for r in rows)))
    return dict(places=places,rows=rows,dates=dates)

def write_start(data):
    """Lekki indeks na start strony: tytuły bez tekstów. Pełny indeks.js przeglądarka pobiera dopiero przy szukaniu."""
    light=dict(data,rows=[r[:4] for r in data['rows']])
    temp=ROOT/'indeks-start.tmp'
    temp.write_text('window.KRONIKI='+json.dumps(light,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
    temp.replace(ROOT/'indeks-start.js')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache',type=Path,help='Lokalny katalog kopii slug.html oraz slug-o.html')
    parser.add_argument('--data',default=datetime.date.today().isoformat())
    parser.add_argument('--kontrola',action='store_true',help='Odczytaj i sprawdź, bez zapisu')
    args=parser.parse_args()
    data=build(args.cache)
    if not args.kontrola:
        data['updated']=datetime.date.fromisoformat(args.data).isoformat()
        dest=ROOT/'indeks.js'
        text='window.KRONIKI='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n'
        if dest.exists():
            old=json.loads(dest.read_text(encoding='utf-8').split('=',1)[1].strip()[:-1])
            if len(data['rows'])<len(old['rows'])*0.9:raise ValueError('Duży ubytek danych. Sprawdź format kronik.')
        temp=dest.with_suffix('.tmp')
        temp.write_text(text,encoding='utf-8')
        temp.replace(dest)
        write_start(data)

