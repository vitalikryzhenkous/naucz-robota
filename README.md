# Naucz robota

Gra głosowa po polsku dla dziecka około 8 lat o tym, jak działa AI. Robot nazywa się Alebob. Trzy etapy: reguła, dane, trening i test. Do tego laboratorium: fizyka, chemia i matma po sześć doświadczeń, Ziemia z ośmioma (minerały, promieniowanie, skamieniałości, ruch lądów, trzęsienia), Detektyw z dwoma (fałszywa moneta, obraz Aleboba), Kosmos z czterema (dzień i noc, fazy Księżyca, armata, pory roku) i Życie z czterema (dzioby, ćmy, serce, plaster miodu). Każda nauka ma jedną zasadę, a doświadczenie od jednej do trzech gwiazdek. Bez serwera, kont, analityki i żywego AI.

- `robot.js` — zwierzęta jako liczby i klasyfikator: najbliższy przykład, przy sprzecznych przykładach „nie wiem”.
- `app.js` — mapa, etapy, pomoc „?”, pomiary A/B (`#pomiar-a`, `#pomiar-b`). Wszystkie etapy są otwarte od razu, w dowolnej kolejności.
- `alebob.js` — Alebob: ciało na sprężynach, wzrok za palcem lub myszką, miny (`POZY`), odpowiedzi na dotyk (`DOTYK`), zabawy w przerwie (`ZABAWY`), ręka wskazująca przycisk z palcem `.tu`. Kiedy jest przerwa, mówi `pauza()` w `app.js`: nigdy w czasie głosu, pokazu i otwartego pytania. W pomiarze wszystko jest wyłączone.
- `lab.js` — półka doświadczeń (`NAUKI`), grupy półek na mapie (`GRUPY` i pole `grupa`), wspólne narzędzia i trzy pierwsze lekcje. Adres: `#lab-1` to półka fizyki, `#lab-1-3` jej trzecie doświadczenie.
- `fizyka.js`, `chemia.js`, `matma.js` — po trzy doświadczenia: scena na płótnie i przebieg. Nowe doświadczenie to wpis `{ id, nazwa, poziom, obraz, graj }`.
- `mineraly.js`, `promienie.js`, `skamienialosci.js` — nauka o Ziemi, po dwa doświadczenia razem z historią (pole `historia`). Promieniowanie jest tylko na ekranie, w domu zostają latarka i monety.
- `fizyka2.js`, `chemia2.js`, `matma2.js`, `ziemia2.js` — po dwa kolejne doświadczenia na tych półkach razem z historią: dwa zeszyty, łódka, tajny mazak, pieprz, cykady, kwadrat z rogów, puzzle z lądów, smok i żaby. Rachunek (tarcie, wyporność, obrót lądów, koła wokół miast) sprawdza test.
- `detektyw.js` — dwa zadania detektywistyczne razem z historią; `podejrzane.js` — reguły zagadki z monetami, bez rysunku.
- `kosmos.js` — dzień i noc, fazy Księżyca, armata Newtona, pory roku. Rozmiary i odległości są umyślnie nieprawdziwe.
- `zycie.js` — dzioby, ćmy, serce, plaster miodu. Płytki i długość wosku wychodzą z geometrii, sprawdza je test.
- `historie.js` — krótka zabawna historia przed każdym doświadczeniem (rysunek i kolejność kwestii `x_…`). Legendy mówią o sobie „podobno” albo „legenda”.
- `misje.js` — misje: dziecko pomaga człowiekowi, sprawdza pewny plan Aleboba i go poprawia. `lemoniada.js` — rachunek cukru i wody, bez rysunku. Adres `#misja-1`, na mapie jej nie ma do próby z dzieckiem.
- `rysunki.js` — małe rysunki SVG do odpowiedzi i kafelków.
- `sceny.js` — rysunek i rachunek ruchu na płótnie. To model, nie nagranie doświadczenia.
- `sfx.js` — dźwięki z Web Audio.
- `lines.js` → `tools/nagraj.sh` → `audio/*.mp3`. Po zmianie tekstu nagraj ponownie: `bash tools/nagraj.sh id`.
- `rodzic.html` — strona dla dorosłych, wyniki z tego urządzenia.

Gra: https://vitalikryzhenkous.github.io/naucz-robota/ · dla dorosłych: https://vitalikryzhenkous.github.io/naucz-robota/rodzic.html

Uruchomienie: `python3 -m http.server`, potem http://localhost:8000. Testy: `npm test`. Przejście doświadczeń w przeglądarce: `node tools/graj.cjs`. Gra w jednym pliku: `python3 tools/makieta.py PLIK.html`, od razu z misją: dopisz `misja-1`.

Zasady pracy, produkt i decyzje (po rosyjsku): `CLAUDE.md`, `docs/`.

W repozytorium nie ma i nie może być danych osobowych: imion, zdjęć, nagrań głosu.

Obrazki: Fluent Emoji (Microsoft, MIT). Głosy: Piper `gosia` i `darkman`, zbiory CC0; modele dostrojone z głosu `lessac`, przed użyciem komercyjnym sprawdź licencję.
