# Ziemia Czarne

Niezależny portal historyczny Adama Birosza. Łączy 76 kronik: 12 miejscowości z gminy Czarne oraz 64 z sąsiednich gmin. Wyczechy i Łoża mają osobne kroniki, choć należą do jednego sołectwa. Wykaz można sprawdzić [na stronie gminy](https://czarne.pl/solectwa.html).

## Czarne i Hammerstein

Strona `miasto/index.html` zawiera kronikę, czytelnię, indeks osób i zestawienia. Tekst do czytania jest na `miasto/opowiesc.html`. Pliki Markdown i CSV służą do pracy poza przeglądarką. Po korekcie tekstu zaktualizuj odpowiedni eksport, potem indeks. Okładka miasta jest współczesną ilustracją AI. Nie zastępuje źródła ikonograficznego. Współrzędne punktu na mapie są orientacyjne.

Karta Czarnego jest pierwsza, a w danych miasto ma indeks 11, Olszanowo 12, Gwieździn 13. Zachowaj porządek w PLACES, NAMES i PINS, aby zachować identyfikatory zapisanych miejscowości.

## Strony tematyczne · 24 grudnia 2026

Nowe strony wspólne powstały z faktów opisanych w kronikach wsi: `po-potopie.html` (1664), `mlyny.html`, `ryby-i-miod.html`, `podania.html`, `granica.html`, `szkoly.html` i `rysopisy.html`. Odnośniki prowadzą do rozdziałów kronik, w których są źródła. Źródła spoza kronik są wypisane na dole strony. Po zmianie w kronice trzeba sprawdzić, czy ten sam fakt nie jest powtórzony na stronie tematycznej.

## Podgląd

Rozpakuj ZIP. Otwórz `index.html` w przeglądarce. Mapa, oś czasu, karty i wyszukiwarka korzystają z plików lokalnych. Pełne teksty i skany miasta są lokalne w katalogu `miasto`. Teksty i skany pozostałych miejscowości otwierają się na dotychczasowych stronach GitHub Pages. Do ich czytania potrzebny jest internet.

Aby przetestować także kopiowanie linków i zakładki w warunkach zbliżonych do publikacji, uruchom w katalogu zawierającym `index.html` poniższe polecenie i otwórz [podgląd](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Gwieździn · 23 grudnia 2026

[Osobna kronika Gwieździna](https://adamzorib.github.io/gwiezdzin/) rozszerza dział „Po sąsiedzku”. Wspólny indeks, kalendarium, skorowidz nazwisk, przewodnik rodzinny, porównania i skrót dziejów uwzględniają wieś. W mapie jest przełącznik na osobny [arkusz 2269 Förstenau z 1935 r.](http://maps.mapywig.org/m/German_maps/series/025K_TK25/2269_(880)_Foerstenau_1935_uniberk_C057609230.jpg) z kolekcji Berkeley w serwisie MapyWIG. Współrzędne punktu podano względem tego wycinka. Okładka jest współczesną ilustracją AI.

## Olszanowo · 23 grudnia 2026

Dołączono kronikę Olszanowa (niem. Elsenau). Wieś leży w gminie Rzeczenica, dlatego ma osobną kartę „Po sąsiedzku”, a tabele dla gminy Czarne jej nie obejmują. Osobne zestawienie jest w `porownania.html#olszanowo`. W `przodkowie.html#kataster` dodano wskazówki do indeksu pruskiego katastru z lat 1772–1773. Autor indeksu zastrzega przedruk, dlatego portal podaje tylko pisownię nazw i liczbę wierszy.

## Krzemieniewo, Nadziejewo i Kijno · 21 grudnia 2026

Dołączono trzy odsyłacze do kronik. Ilustracje pochodzą ze strategii gminy z 2026 r., spisu uczniów progimnazjum w Debrznie z 1896 r. i wojewódzkiego wykazu dróg z 1988 r. Podpisy i źródła są w czytelniach. Wyszukiwarka obejmuje zmiany we wszystkich sześciu kronikach z obu aktualizacji.

## Sokole, Domisław i Sierpowo · 21 grudnia 2026

W sekcji „Ostatnie odkrycia” dodano trzy historie, zachowując wcześniejsze wpisy. Wycinek mapy Sokola pochodzi z arkusza Hammerstein 2367, notatka o balonie z „Wilhelmsburger Gemeindezeitung” z 5 III 1901 r., a korespondencja z Chojnic z „Ostdeutsche Presse” z 11 XII 1915 r. Dokładne przypisy są w kronikach. W razie następnej aktualizacji warto zmienić parametr wersji w odsyłaczu do indeks.js.

## Aktualizacja „Paul Panske” — 20 grudnia 2026

W tej wersji portal zyskał dział „Postacie”. Wybierz Postacie w górnym menu, poszukaj „Paul Panske”, „Paweł Panske” albo „Pansky”, lub przejdź wprost do [opowieści o Panskem](paul-panske.html). Działa również zapisanie biogramu przez ikonę zakładki w wynikach wyszukiwania. Nowa podstrona ma własną czytelnię. Jej cztery części można udostępniać osobno przy użyciu fragmentów adresu `#nadziejewo`, `#bincze`, `#biernatka` i `#raciniewo`. Przycisk drukowania dołącza wszystkie cztery przykłady, niezależnie od wybranej karty.

## Wdrożenie zmian

Przenieś do katalogu głównego repozytorium `adamzorib/czarne` pliki wymienione w wykazie zmian w paczce. Zachowaj istniejące konfiguracje i nowsze edycje. Bezpośredni adres publikacji to [miasto](https://adamzorib.github.io/czarne/miasto/). Folder `miasto` korzysta ze wspólnych zasobów portalu. Ostatnio czytany rozdział i preferowany rozmiar pisma zapisuje skrypt `miasto/miasto.js`. Na stronie opowieści ustawienia pozostają w pamięci lokalnej danej przeglądarki, jeżeli jest dostępna.

### Test po aktualizacji

- Sprawdź `node --check portal.js`, `node --check miasto/miasto.js` i `python3 narzedzia/sprawdz.py`.
- Wyszukaj „Klara Pich” i „Elio Materassi”. Otwórz też „Helena Patalas” oraz „Paul Panske”, żeby sprawdzić dotychczasowe wpisy.
- Wybierz na mapie Czarne, zmień język na niemiecki, przejdź do kroniki i powiększ skan „Nowy przywilej miasta, 1526”.
- Otwórz opowieść, przejdź do rozdziału o fotografii, przeładuj bez fragmentu adresu. Włącz powiększenie liter i wydruk.
- Program do odnawiania indeksu odczytuje strony miasta z plików. Ich publikacja nie wymaga uruchamiania serwera aplikacji.

### Reprodukcje w artykule o Paulu Panskem

Dokumenty są reprodukcjami wydań z 1921 i 1935 roku. Nazwy plików odnoszą się do stron drukowanych. Strony 24, 162 i 163 pokazano we fragmentach, strony 116, 117 i 51 w całości. Obraz 69 z wydania toruńskiego pochodzi bezpośrednio z Kujawsko-Pomorskiej Biblioteki Cyfrowej. Fotografia, fragment życiorysu i karta tytułowa zostały odczytane z artykułu Jerzego Szwankowskiego. Dane bibliograficzne i odsyłacze znajdują się pod koniec opowieści. Portret jest fotografią archiwalną. Współczesny montaż okładkowy wykorzystuje także mapę oraz fragment druku. Przy przenoszeniu strony zachowaj podpisy, odnośniki i pliki licencji.


## Nazwiska i porównania · 22 grudnia 2026

`nazwiska.html` tworzy polecenie `python3 -B narzedzia/nazwiska.py`. Uruchom je po każdym odświeżeniu indeksu. Program bierze zdania z `indeks.js`, listę nazwisk z `narzedzia/nazwiska.txt`, a wygląd strony z `narzedzia/nazwiska-szablon.html`. Nie poprawiaj ręcznie `nazwiska.html`, bo zmiany znikną. Na liście są osoby z dokumentów sprzed 1950 roku. Nie dopisuj osób żyjących ani autorów opracowań. Po dopisaniu nazwiska sprawdź, czy program nie znalazł zwykłego słowa albo nazwy miejscowości. Takie trafienia wyłącza się znakiem `!`.

`dzieje.html` streszcza kroniki w dziesięciu rozdziałach. Nie ma własnych źródeł, więc po każdej zmianie faktów w kronikach trzeba sprawdzić, czy streszczenie nadal się zgadza.

`zadania.html` to zadania dla szkół. Odpowiedzi opierają się na skanach pokazanych na stronie, w plikach `assets/zadanie-*.webp`.

`porownania.html` jest pisana ręcznie. Po zmianie liczby lub daty w kronice trzeba ją poprawić także tutaj. Tak samo ręcznie powstaje `bitwa.html`, strona o kwietniu 1627 roku, `luty-1945.html`, przejście frontu przez gminę i sąsiednie wsie, `po-potopie.html`, gospodarze w 24 wsiach w spisie z 1664 roku, `jency.html`, jeńcy Stalagu II B pracujący we wsiach, `trasa.html`, wycieczka z Gwieździna do Bińcza z mapą z danych OpenStreetMap, `kasztelania.html`, cztery grody nad jeziorami i kasztelanowie ze Szczytna, `okolica-1800.html`, mapa Schroettera z lat 1796–1802 na dzisiejszym zdjęciu, `cztery-mapy.html`, jeden kadr na mapach z 1800, 1874 i lat trzydziestych oraz na dzisiejszym zdjęciu, `rok-1986.html`, mapa z końca PRL i studnie głębinowe, `gazety.html`, 59 wiadomości prasowych z lat 1965–2010, `mieszkancy.html`, ludność okolicznych wsi w 1871, 1939 i 2021 roku, `mlyny.html`, młyny od 1344 do 1947 roku, `rysopisy.html`, dziewięć osób opisanych w listach gończych i ogłoszeniach z lat 1805–1863, `wtedy-i-dzis.html`, porównanie mapy ze zdjęciem lotniczym i rzeźbą terenu, `pradzieje.html`, stanowiska archeologiczne i dawne groby, `zwyczaje.html`, święta i zwyczaje w ciągu roku, `dzwony.html`, napisy i losy dzwonów z całej okolicy, `rocznice.html`, okrągłe rocznice w 2027 roku, `ludzie.html`, krótkie portrety mieszkańców, `slownik.html`, wyjaśnienia miar i urzędów z przelicznikiem na hektary, `przodkowie.html`, przewodnik po nazwach, urzędach, księgach i cmentarzach, i `co-zobaczyc.html`, przewodnik po miejscach. Każda ma źródła na końcu. Wszystkie te strony i `nazwiska.html` korzystają z `podstrony.css` i `podstrony.js`.

Daty bez roku, na przykład „Wczesna epoka żelaza”, mają przypisany umowny rok w słowniku ERAS w `narzedzia/indeks.py`.

## Jak korzystać

- Wpisz „Helena Patalas”, „Dumke”, „Baerenhuette” albo „huta szkła”. Wyszukiwarkę otwiera też Ctrl + K lub ⌘ + K. Zaznacz miejscowość i wybierz rodzaj materiału. Nazwa wsi jako zapytanie uwzględnia całą jej kronikę oraz wzmianki w pozostałych.
- Po uruchomieniu przez HTTP lub HTTPS wybierz „Kopiuj link”. Adres zawiera wpisane hasło i filtry. Przed wysłaniem go sprawdź, czy chcesz udostępnić te informacje.
- Zakładki pozostają w tej przeglądarce na danym urządzeniu. Nie przenoszą się między podglądem lokalnym a opublikowaną stroną. Zmiana identyfikatora rozdziału może usunąć starą zakładkę.
- Na mapie wybierz pinezkę lub miejscowość z listy. Zmień język podpisów albo powiększ widok. Po powiększeniu przeciągaj mapę. Po zaznaczeniu mapy działają również klawisze +, −, 0 i strzałki.
- Oś czasu grupuje daty według początku podanego okresu. Daty samego roku wyświetlane są przed datami dziennymi tego roku w porządku rosnącym. Niektóre odsyłacze prowadzą do całego kalendarium, jeśli wpis nie ma osobnego identyfikatora.
- Archiwum przeszukuje podpisy reprodukcji. Wyszukiwarka nie rozpoznaje tekstu na obrazie. Weryfikuj ustalenia w przypisach i skanach dostępnych na stronach kronik.

## Zawartość po dodaniu Czarnego

Indeks z 25 grudnia 2026 r. obejmuje 152 stron, po dwie dla każdej miejscowości. W portalu można wyszukać 28568 pozycji, a w kalendarium jest 6720 dat, od wczesnej epoki żelaza do 2026 roku. Poszczególne osoby, dokumenty i wydarzenia mogą występować w kilku kronikach.

| Rodzaj | Liczba wpisów |
| --- | ---: |
| Miejscowości | 76 |
| Części kronik | 6285 |
| Rozdziały opowieści | 2611 |
| Indeksy osób | 2440 |
| Dokumenty i ilustracje | 2219 |
| Bibliografie | 14937 |

## Odświeżanie po zmianach w kronikach

Przy pierwszej publikacji gotowy indeks jest już w paczce. Do jego aktualizacji lub kontroli użyj Pythona 3.10+ z biblioteką lxml. W Windows polecenie `python3` można zastąpić `py -3`. Narzędzia uruchamiaj w katalogu projektu. Instalacja zależności może odbyć się w środowisku wirtualnym poza projektem.

```sh
python3 -m pip install lxml
python3 -B narzedzia/sprawdz.py
```

`indeks.py` zapisuje dwa pliki. `indeks-start.js` ma same tytuły i kalendarium, wczytuje się razem ze stroną. Pełny `indeks.js` z tekstami przeglądarka pobiera dopiero przy pierwszym szukaniu. Oba muszą pochodzić z jednego uruchomienia, pilnuje tego `sprawdz.py`.

Po opublikowaniu zmian w kronikach uruchom poniższe polecenia. Pierwsze pobiera aktualne wersje 150 stron, dodaje dwie lokalne strony z katalogu `miasto` i odbudowuje `indeks.js`, drugie odświeża skorowidz nazwisk, a trzecie sprawdza gotowy zestaw.

```sh
python3 -B narzedzia/indeks.py
python3 -B narzedzia/nazwiska.py
python3 -B narzedzia/sprawdz.py
```

Sprawdź zestawienie liczebności, odnośniki i podgląd, a potem opublikuj pliki `indeks.js`, `indeks-start.js` oraz `nazwiska.html`. Opcja `--kontrola` w `indeks.py` pozwala najpierw sprawdzić publiczne strony bez zapisywania indeksu. Przy zmianie układu kronik mogą być potrzebne poprawki w selektorach skryptu. Okładki, podpisy mapy, linki na kartach i wpisy w dziale „Ostatnie odkrycia” są dobierane ręcznie.

Sam skrypt `sprawdz.py` nie wymaga internetu. Sprawdza pliki, spójność indeksu i główne linki kart. Jeśli masz lokalne kopie stron pod nazwami np. `biernatka.html` i `biernatka-o.html`, dodaj `--cache KATALOG`, aby zweryfikować również fragmenty odnośników w tych kopiach. Surowe kopie stron pozostają poza paczką.

## Materiały

Panorama tytułowa to współczesna ilustracja AI inspirowana Pomorzem. Zabudowa i postacie są wyobrażone. Karty korzystają z okładek kronik. Na mapie zestawiono fragmenty arkuszy Hammerstein i Ruthenberg z lat 1934–1935 z Archiwum Map WIG. Położenie znaczników jest orientacyjne. Autorów zdjęć wzorcowych, linki do skanów, zakres zmian i licencje podano w oknie „Ilustracje i licencje”. Pliki licencji krojów pisma znajdują się w katalogu `assets`. Zachowaj te informacje przy publikacji.
