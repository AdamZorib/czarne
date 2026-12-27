# Ziemia Czarne: data files

Sources and data on the history of 76 places in and around the former Kreis Schlochau (West Prussia, today mostly powiat człuchowski in Poland). The files are made from the local chronicles listed at <https://adamzorib.github.io/czarne/>. The guide in English and German is at <https://adamzorib.github.io/czarne/research.html>.

Author: Adam Birosz, written with the help of AI. The material has not been peer reviewed. Please check a statement against its source before you use it. Every row links back to the chronicle, and the chronicle links to the source.

## Format

All `.csv` files: UTF-8 with BOM, separator `;`, first row = column names in Polish. The text is in Polish. Quotations and titles keep the original language.

| File | One row is | Columns |
|---|---|---|
| `regesty.csv` | one dated record up to 1772 | Data = date as written, Rok/Miesiąc/Dzień = year/month/day as numbers (negative = BC). They are for sorting only. Rok is never empty: a range gets its first year and a century its starting year, so “XV wiek” has 1400 and “Wczesna epoka żelaza” has -700. Miesiąc and Dzień are empty when unknown. Quote Data, not Rok, Miejscowość = place, Nazwa niemiecka = German name, Treść = content, Źródła = sources, Adres w kronice = link |
| `kalendarium.csv` | one dated entry, all periods | Miejscowość = place, Nazwa niemiecka = German name, Data = date as written, Treść = content, Źródła = sources, separated by a vertical bar, Adres w kronice = link. There are no numeric date columns in this file |
| `zrodla.csv` | one source note | Miejscowość = place, Numer w kronice = note number, Język lub typ = language or type (DE, PL, EN, FR, RU, UK, IT, PT; ŁAC = Latin, PL / ŁAC = Polish and Latin, KASZ = Kashubian, MAPA = map, AKTA = records, FOTO = photograph), Tytuł = title, Uwagi i strony = remarks and pages, Jak sprawdzono = how it was read, Adres źródła = source URL, Adres w kronice = link, Rozdziały = chapter anchors that use it |
| `przywileje.csv` | one number in P. Panske, *Handfesten der Komturei Schlochau* (1921) | Nr, Data = date, Wystawiono = place of issue, Nazwa w wydaniu = heading in the edition, Dziś = present-day name, Treść = summary, Strona = page, W kronice = links |
| `przeklady.csv` | one section of a charter | Nr w wydaniu = number in Panske, Miejscowość = place, Data = date, Odcinek = section, Oryginał = original text, Przekład = Polish translation (made with AI), Źródło tekstu = where the original text was taken from |
| `przywileje-tei.xml` | the same charters as one TEI P5 file (teiCorpus) | Each charter is a TEI element with `div type="edition"` (original text) and `div type="translation"` (Polish, made with AI, not reviewed by a historian). Sections are aligned with `corresp`. The corpus header holds a list of persons that points to the charters |
| `osoby-przywileje.csv` | one mention of a person in a translated charter | Identyfikator = person id used on this site (one id can cover several spellings), Osoba = person, Zapis w dokumencie = spelling in the charter, Rola = role (issuer, recipient, witness, mentioned), Kim był według dokumentu = office or status in the charter, Rok = year, Nr w wydaniu = number in Panske, Miejscowość = place the charter is about |
| `miejsca-przywileje.csv` | one place, water or boundary mark in a translated charter | Zapis w dokumencie = spelling in the charter, Rodzaj = kind, Dziś albo położenie = present-day name or rough location, Pewność = certainty (pewne = certain, najpewniej = probable, sporne = disputed, nie wiadomo = unknown), Skąd to wiemy = basis, Co mówi dokument = what the charter says, Rok = year, Nr w wydaniu = number in Panske, Dokument dla = charter for |
| `listy.csv` | one item of the Ordensbriefarchiv (GStA PK, XX. HA, OBA) whose catalogue description mentions Schlochau | Nr OBA = item number, Data = date in words, Rok/Miesiąc/Dzień = year/month/day (empty when the catalogue gives none), Miejsce = place of writing, Kto = sender or kind of record, Do kogo = recipient, Treść = Polish version of the catalogue description (made with AI; we have not seen the letters), Temat = subject, Miejscowości = places covered by our chronicles, Dawna sygnatura = former shelf mark, Adres w katalogu = link to the catalogue |
| `nazwy.csv` | one dated spelling of a place name | Miejscowość = place, Zapis = spelling, Rok = year, Źródło = source, Adres w kronice = link |
| `miejscowosci-lpf.json` | one place with all its dated spellings | [Linked Places Format](https://github.com/LinkedPasts/linked-places-format), a JSON-LD form of GeoJSON used by the World Historical Gazetteer. Spellings are the ones from `nazwy.csv`, each with source and date |
| `ludnosc.csv` | one population figure | Miejscowość = place, Rok = year as written (36 rows have a full date, a range or a word, for example “1 I 2025” or “1912–1913”), Liczba = number, Co policzono = who was counted (inhabitants, whole municipality, families, farms …), Źródła = sources |
| `miejscowosci.csv` | one place | German name before 1945, other old spellings, name just after the war, municipality today, latitude, longitude, former registry office, Protestant parish, Catholic parish, chronicle |
| `proba.csv` | one of 160 randomly drawn statements checked against the source | Akapit w dniu próby = the paragraph as it stood on the day of the check, Źródło = the source checked, Ocena = verdict: zgodne = correct, drobna nieścisłość = minor inaccuracy, błąd = error, źródła nie udało się obejrzeć = source could not be seen. Na czym sprawdzono = checked on: obraz strony = page image, tekst = text, wycinek w kronice = clipping. Co było nie tak = what was wrong |

`miejscowosci.geojson` has the same places as points (WGS 84). Properties: id, nazwa = Polish name, nazwa_przed_1945 = German name, gmina = municipality today, najstarszy_zapis = oldest spelling in `nazwy.csv`, rok_zapisu = its year, kronika = link, wikidata, simc = Polish place register number, geonames. An identifier is missing where we do not know it. `zrodla.js` and `czytelnia.js` serve the search pages and are not meant for reuse.

## Values of “Jak sprawdzono” (how the source was read)

* Odczyt ze skanu, Sprawdzono na obrazie strony: read from a page image
* Tekst rozpoznany maszynowo: read from machine-recognised text, spelling and numbers may be wrong
* Sprawdzono ze źródłem: compared with the source
* Opracowanie wtórne: secondary literature
* Tekst cyfrowy, Strona internetowa: born-digital text, web page

## Licence

The files in this folder are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). You may copy, change and publish them, also commercially, if you name the author, link to this page and say what you changed. Credit line: Adam Birosz, *Ziemia Czarne*, <https://adamzorib.github.io/czarne/>, CC BY 4.0. The licence covers our own work: the selection, the notes and the Polish texts. It does not cover quotations, the German catalogue descriptions behind `listy.csv`, or the photographs and scans on the website.

## How to cite

Adam Birosz, *Ziemia Czarne. Kroniki 76 miejscowości*, file name, <https://adamzorib.github.io/czarne/dane/…>, date of access.

## Deutsch, kurz

Daten zur Geschichte von 76 Orten im und um den früheren Kreis Schlochau. CSV, UTF-8, Trennzeichen Semikolon, Überschriften und Texte polnisch. Jede Zeile verweist auf die Chronik, die Chronik auf die Quelle. Mit Hilfe von KI geschrieben, nicht begutachtet. Bitte vor der Verwendung an der Quelle prüfen. Lizenz: CC BY 4.0, bitte Adam Birosz, Ziemia Czarne, mit Link nennen.
