# Naucz robota

Gra głosowa po polsku dla dziecka około 8 lat o tym, jak działa AI. Robot nazywa się Alebob. Trzy etapy: reguła, dane, trening i test. Do tego laboratorium: fizyka, chemia i matma, każda z jedną zasadą. Bez serwera, kont, analityki i żywego AI.

- `robot.js` — zwierzęta jako liczby i klasyfikator: najbliższy przykład, przy sprzecznych przykładach „nie wiem”.
- `app.js` — mapa, etapy, pomoc „?”, pomiary A/B (`#pomiar-a`, `#pomiar-b`), wszystkie etapy otwarte: `#wszystko`.
- `alebob.js` — twarz: wzrok za palcem lub myszką, miny, żarty. W pomiarze wyłączone.
- `lab.js` — przebieg trzech lekcji: pokaz, zakład, próba, nowy przypadek, pomyłka Aleboba (`#lab-1` do `#lab-3`).
- `sceny.js` — rysunek i rachunek ruchu na płótnie. To model, nie nagranie doświadczenia.
- `sfx.js` — dźwięki z Web Audio.
- `lines.js` → `tools/audio.py` → `audio/*.mp3`. Po zmianie tekstu nagraj ponownie.
- `rodzic.html` — strona dla dorosłych, wyniki z tego urządzenia.

Gra: https://vitalikryzhenkous.github.io/naucz-robota/ · dla dorosłych: https://vitalikryzhenkous.github.io/naucz-robota/rodzic.html

Uruchomienie: `python3 -m http.server`, potem http://localhost:8000. Testy: `npm test`.

W repozytorium nie ma i nie może być danych osobowych: imion, zdjęć, nagrań głosu.

Obrazki: Fluent Emoji (Microsoft, MIT). Głosy: Piper `gosia` i `darkman`, zbiory CC0; modele dostrojone z głosu `lessac`, przed użyciem komercyjnym sprawdź licencję.
