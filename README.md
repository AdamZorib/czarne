# Ziemia Czarne

Niezależny portal historyczny Adama Birosza. Łączy 11 kronik miejscowości z gminy Czarne. Wyczechy i Łoża mają osobne kroniki, choć należą do jednego sołectwa. Wykaz można sprawdzić [na stronie gminy](https://czarne.pl/solectwa.html).

## Podgląd

Rozpakuj ZIP. Otwórz `index.html` w przeglądarce. Mapa, oś czasu, karty i wyszukiwarka korzystają z plików lokalnych. Pełne teksty i skany otwierają się na dotychczasowych stronach GitHub Pages. Do ich czytania potrzebny jest internet.

Aby przetestować także kopiowanie linków i zakładki w warunkach zbliżonych do publikacji, uruchom w katalogu zawierającym `index.html` poniższe polecenie i otwórz [podgląd](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Krzemieniewo, Nadziejewo i Kijno · 21 grudnia 2026

Dołączono trzy odsyłacze do kronik. Ilustracje pochodzą ze strategii gminy z 2026 r., spisu uczniów progimnazjum w Debrznie z 1896 r. i wojewódzkiego wykazu dróg z 1988 r. Podpisy i źródła są w czytelniach. Wyszukiwarka obejmuje zmiany we wszystkich sześciu kronikach z obu aktualizacji.

## Sokole, Domisław i Sierpowo · 21 grudnia 2026

W sekcji „Ostatnie odkrycia” dodano trzy historie, zachowując wcześniejsze wpisy. Wycinek mapy Sokola pochodzi z arkusza Hammerstein 2367, notatka o balonie z „Wilhelmsburger Gemeindezeitung” z 5 III 1901 r., a korespondencja z Chojnic z „Ostdeutsche Presse” z 11 XII 1915 r. Dokładne przypisy są w kronikach. W razie następnej aktualizacji warto zmienić parametr wersji w odsyłaczu do indeks.js.

## Aktualizacja „Paul Panske” — 20 grudnia 2026

W tej wersji portal zyskał dział „Postacie”. Wybierz Postacie w górnym menu, poszukaj „Paul Panske”, „Paweł Panske” albo „Pansky”, lub przejdź wprost do [opowieści o Panskem](paul-panske.html). Działa również zapisanie biogramu przez ikonę zakładki w wynikach wyszukiwania. Nowa podstrona ma własną czytelnię. Jej cztery części można udostępniać osobno przy użyciu fragmentów adresu `#nadziejewo`, `#bincze`, `#biernatka` i `#raciniewo`. Przycisk drukowania dołącza wszystkie cztery przykłady, niezależnie od wybranej karty.

## Aktualizacja istniejącego repozytorium

Po rozpakowaniu ZIP-a otrzymasz kompletny folder `czarne`. Podstawą są wcześniejsza paczka i sprawdzona publiczna wersja portalu. Zachowano już obecny na stronie licznik GoatCounter. Nie jest potrzebny nowy projekt. Podstrona korzysta z krojów pisma, znaku i podglądu mapy z istniejącego katalogu `assets`.

### Instrukcja do wklejenia w Claude Code

> Zaktualizuj istniejący portal GitHub Pages w repozytorium adamzorib/czarne. Porównaj stan repozytorium z rozpakowanym folderem czarne. Dodaj do katalogu głównego witryny plik paul-panske.html i cały podkatalog panske. Z index.html i portal.js przenieś tylko różnice potrzebne do dodania działu Postacie, karty z portretem, wyszukiwania biogramu i zapisywania go w zakładkach. Zachowaj nowsze zmiany, analitykę GoatCounter oraz dotychczasowe adresy i ustawienia Pages. Nie duplikuj skryptu licznika. Nie nadpisuj indeksu, kronik ani grafiki innych stron. Uzupełnij README o opis tej aktualizacji. Nie dodawaj ZIP-a ani drugiego katalogu czarne wewnątrz witryny. Uruchom testy opisane poniżej, sprawdź różnice i opublikuj aktualizację zwykłym commitem. Po wdrożeniu sprawdź na stronie głównej dział Postacie, wyszukanie Pansky i otwarcie biogramu, a na podstronie wybór dokumentu, powiększenie, przypisy oraz powrót do portalu. Zwróć działający link do artykułu.

### Kontrola przed publikacją

- Z głównego katalogu uruchom `node --check portal.js` i `node --check panske/czytelnia.js`. Opcjonalna kontrola indeksu kronik wymaga Pythona i lxml. Polecenia są poniżej.
- W podglądzie sprawdź `index.html#postacie`, wybierz kartę z portretem i przejdź przez wszystkie cztery dokumenty. Z poziomu strony głównej wyszukaj też „Helena Patalas”, żeby potwierdzić działanie poprzedniego indeksu.
- W przeglądarce przy małej szerokości sprawdź, czy po kliknięciu skanu możesz go powiększyć, przewinąć i zamknąć. Skróty w oknie skanu to +, −, 0 i Escape.
- Docelowy adres to [podstrona portalu](https://adamzorib.github.io/czarne/paul-panske.html). Dopiero wdrożenie plików uruchomi ją pod tym adresem.

### Pliki zmienione względem publicznej wersji

- `index.html` zawiera link w menu, zajawkę oraz odnośnik do dodatkowych stylów.
- `portal.js` dodaje wynik wyszukiwania dla biogramu. Jest niezależny od pliku `indeks.js`, który nadal można odnawiać narzędziem do kronik.
- `paul-panske.html` i cały katalog `panske/` tworzą nowy artykuł, jego oprawę i czytelnię. Plik `panske/postacie.css` odpowiada za kartę na stronie głównej.
- `README.md` opisuje aktualizację. Pozostałe pliki służą do pełnego podglądu lokalnego.

### Reprodukcje

Dokumenty są reprodukcjami wydań z 1921 i 1935 roku. Nazwy plików odnoszą się do stron drukowanych. Strony 24, 162 i 163 pokazano we fragmentach, strony 116, 117 i 51 w całości. Obraz 69 z wydania toruńskiego pochodzi bezpośrednio z Kujawsko-Pomorskiej Biblioteki Cyfrowej. Fotografia, fragment życiorysu i karta tytułowa zostały odczytane z artykułu Jerzego Szwankowskiego. Dane bibliograficzne i odsyłacze znajdują się pod koniec opowieści. Portret jest fotografią archiwalną. Współczesny montaż okładkowy wykorzystuje także mapę oraz fragment druku. Przy przenoszeniu strony zachowaj podpisy, odnośniki i pliki licencji.


## Jak korzystać

- Wpisz „Helena Patalas”, „Dumke”, „Baerenhuette” albo „huta szkła”. Wyszukiwarkę otwiera też Ctrl + K lub ⌘ + K. Zaznacz miejscowość i wybierz rodzaj materiału. Nazwa wsi jako zapytanie uwzględnia całą jej kronikę oraz wzmianki w pozostałych.
- Po uruchomieniu przez HTTP lub HTTPS wybierz „Kopiuj link”. Adres zawiera wpisane hasło i filtry. Przed wysłaniem go sprawdź, czy chcesz udostępnić te informacje.
- Zakładki pozostają w tej przeglądarce na danym urządzeniu. Nie przenoszą się między podglądem lokalnym a opublikowaną stroną. Zmiana identyfikatora rozdziału może usunąć starą zakładkę.
- Na mapie wybierz pinezkę lub miejscowość z listy. Zmień język podpisów albo powiększ widok. Po powiększeniu przeciągaj mapę. Po zaznaczeniu mapy działają również klawisze +, −, 0 i strzałki.
- Oś czasu grupuje daty według początku podanego okresu. Daty samego roku wyświetlane są przed datami dziennymi tego roku w porządku rosnącym. Niektóre odsyłacze prowadzą do całego kalendarium, jeśli wpis nie ma osobnego identyfikatora.
- Archiwum przeszukuje podpisy reprodukcji. Wyszukiwarka nie rozpoznaje tekstu na obrazie. Weryfikuj ustalenia w przypisach i skanach dostępnych na stronach kronik.

## Zawartość pierwszego wydania

Indeks z 21 grudnia 2026 r. obejmuje 22 publiczne strony, po dwie dla każdej miejscowości. W portalu można wyszukać 2547 pozycji i 592 wpisów kalendarium z lat 1342–2026. Poszczególne osoby, dokumenty i wydarzenia mogą występować w kilku kronikach.

| Rodzaj | Liczba wpisów |
| --- | ---: |
| Miejscowości | 11 |
| Części kronik | 447 |
| Rozdziały opowieści | 279 |
| Indeksy osób | 319 |
| Dokumenty i ilustracje | 447 |
| Bibliografie | 1044 |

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

Sprawdź zestawienie liczebności, odnośniki i podgląd, a potem opublikuj zaktualizowany `indeks.js`. Opcja `--kontrola` w `indeks.py` pozwala najpierw sprawdzić publiczne strony bez zapisywania indeksu. Przy zmianie układu kronik mogą być potrzebne poprawki w selektorach skryptu. Okładki, podpisy mapy, linki na kartach i wpisy w dziale „Ostatnie odkrycia” są dobierane ręcznie.

Sam skrypt `sprawdz.py` nie wymaga internetu. Sprawdza pliki, spójność indeksu i główne linki kart. Jeśli masz lokalne kopie stron pod nazwami np. `biernatka.html` i `biernatka-o.html`, dodaj `--cache KATALOG`, aby zweryfikować również fragmenty odnośników w tych kopiach. Surowe kopie stron pozostają poza paczką.

## Materiały

Panorama tytułowa to współczesna ilustracja AI inspirowana Pomorzem. Zabudowa i postacie są wyobrażone. Karty korzystają z okładek kronik. Na mapie zestawiono fragmenty arkuszy Hammerstein i Ruthenberg z lat 1934–1935 z Archiwum Map WIG. Położenie znaczników jest orientacyjne. Autorów zdjęć wzorcowych, linki do skanów, zakres zmian i licencje podano w oknie „Ilustracje i licencje”. Pliki licencji krojów pisma znajdują się w katalogu `assets`. Zachowaj te informacje przy publikacji.
