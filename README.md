# Ziemia Czarne

Niezależny portal historyczny Adama Birosza. Łączy 11 kronik miejscowości z gminy Czarne. Wyczechy i Łoża mają osobne kroniki, choć należą do jednego sołectwa. Wykaz można sprawdzić [na stronie gminy](https://czarne.pl/solectwa.html).

## Podgląd

Rozpakuj ZIP. Otwórz `index.html` w przeglądarce. Mapa, oś czasu, karty i wyszukiwarka korzystają z plików lokalnych. Pełne teksty i skany otwierają się na dotychczasowych stronach GitHub Pages. Do ich czytania potrzebny jest internet.

Aby przetestować także kopiowanie linków i zakładki w warunkach zbliżonych do publikacji, uruchom w katalogu zawierającym `index.html` poniższe polecenie i otwórz [podgląd](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Instrukcja do wklejenia w Claude Code

> Opublikuj zawartość folderu Ziemia-Czarne-portal jako niezależną stronę GitHub Pages w repozytorium adamzorib/czarne. Sprawdź najpierw, czy repozytorium istnieje i do czego służy. Jeśli nie istnieje, utwórz publiczne repozytorium czarne. Zachowaj istniejące pliki i historię. W razie kolizji z innym projektem zatrzymaj publikację i opisz problem. Umieść zawartość tego folderu wraz z .nojekyll bezpośrednio w głównym katalogu repozytorium. Nie dodawaj ZIP-a ani dodatkowego katalogu nadrzędnego. Nie modyfikuj repozytoriów kronik. Sprawdź pliki zgodnie z README. Wypchnij zwykły commit i ustaw publikację Pages z głównego katalogu gałęzi main. Po wdrożeniu sprawdź stronę główną pod adresem https://adamzorib.github.io/czarne/ oraz widok #mapa, wyszukanie Helena Patalas, link do oryginalnego rozdziału i działanie na telefonie. Podaj finalny adres i wynik testów.

Adres powyżej jest planowany. Przy zmianie nazwy repozytorium popraw w `index.html` trzy adresy zawierające `/czarne/` w polach canonical, og:url i og:image. Pliki grafiki i skryptów mają ścieżki względne. Portal jest statyczny i nie wymaga procesu budowania.

Po publikacji możesz dodać w każdej kronice wspólny odsyłacz powrotny.

```html
<a href="https://adamzorib.github.io/czarne/">Ziemia Czarne · Wszystkie kroniki</a>
```

## Jak korzystać

- Wpisz „Helena Patalas”, „Dumke”, „Baerenhuette” albo „huta szkła”. Wyszukiwarkę otwiera też Ctrl + K lub ⌘ + K. Zaznacz miejscowość i wybierz rodzaj materiału. Nazwa wsi jako zapytanie uwzględnia całą jej kronikę oraz wzmianki w pozostałych.
- Po uruchomieniu przez HTTP lub HTTPS wybierz „Kopiuj link”. Adres zawiera wpisane hasło i filtry. Przed wysłaniem go sprawdź, czy chcesz udostępnić te informacje.
- Zakładki pozostają w tej przeglądarce na danym urządzeniu. Nie przenoszą się między podglądem lokalnym a opublikowaną stroną. Zmiana identyfikatora rozdziału może usunąć starą zakładkę.
- Na mapie wybierz pinezkę lub miejscowość z listy. Zmień język podpisów albo powiększ widok. Po powiększeniu przeciągaj mapę. Po zaznaczeniu mapy działają również klawisze +, −, 0 i strzałki.
- Oś czasu grupuje daty według początku podanego okresu. Daty samego roku wyświetlane są przed datami dziennymi tego roku w porządku rosnącym. Niektóre odsyłacze prowadzą do całego kalendarium, jeśli wpis nie ma osobnego identyfikatora.
- Archiwum przeszukuje podpisy reprodukcji. Wyszukiwarka nie rozpoznaje tekstu na obrazie. Weryfikuj ustalenia w przypisach i skanach dostępnych na stronach kronik.

## Zawartość pierwszego wydania

Indeks z 20 grudnia 2026 r. obejmuje 22 publiczne strony, po dwie dla każdej miejscowości. W portalu można wyszukać 2296 pozycji i 470 wpisów kalendarium z lat 1342–2026. Poszczególne osoby, dokumenty i wydarzenia mogą występować w kilku kronikach.

| Rodzaj | Liczba wpisów |
| --- | ---: |
| Miejscowości | 11 |
| Części kronik | 372 |
| Rozdziały opowieści | 262 |
| Indeksy osób | 278 |
| Dokumenty i ilustracje | 416 |
| Bibliografie | 957 |

## Odświeżanie po zmianach w kronikach

Przy pierwszej publikacji gotowy indeks jest już w paczce. Do jego aktualizacji lub kontroli użyj Pythona 3.10+ z biblioteką lxml. W Windows polecenie `python3` można zastąpić `py -3`. Narzędzia uruchamiaj w katalogu projektu. Instalacja zależności może odbyć się w środowisku wirtualnym poza projektem.

```sh
python3 -m pip install lxml
python3 -B narzedzia/sprawdz.py
```

Po opublikowaniu zmian w kronikach uruchom poniższe polecenia. Pierwsze pobiera aktualne wersje 22 stron i odbudowuje `indeks.js`, drugie sprawdza gotowy zestaw.

```sh
python3 -B narzedzia/indeks.py
python3 -B narzedzia/sprawdz.py
```

Sprawdź zestawienie liczebności, odnośniki i podgląd, a potem opublikuj zaktualizowany `indeks.js`. Opcja `--kontrola` w `indeks.py` pozwala najpierw sprawdzić publiczne strony bez zapisywania indeksu. Przy zmianie układu kronik mogą być potrzebne poprawki w selektorach skryptu. Okładki, podpisy mapy, linki na kartach i trzy „Ostatnie odkrycia” są dobierane ręcznie.

Sam skrypt `sprawdz.py` nie wymaga internetu. Sprawdza pliki, spójność indeksu i główne linki kart. Jeśli masz lokalne kopie stron pod nazwami np. `biernatka.html` i `biernatka-o.html`, dodaj `--cache KATALOG`, aby zweryfikować również fragmenty odnośników w tych kopiach. Surowe kopie stron pozostają poza paczką.

## Materiały

Panorama tytułowa to współczesna ilustracja AI inspirowana Pomorzem. Zabudowa i postacie są wyobrażone. Karty korzystają z okładek kronik. Na mapie zestawiono fragmenty arkuszy Hammerstein i Ruthenberg z lat 1934–1935 z Archiwum Map WIG. Położenie znaczników jest orientacyjne. Autorów zdjęć wzorcowych, linki do skanów, zakres zmian i licencje podano w oknie „Ilustracje i licencje”. Pliki licencji krojów pisma znajdują się w katalogu `assets`. Zachowaj te informacje przy publikacji.
