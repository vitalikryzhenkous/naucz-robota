# Naucz robota

Gra głosowa po polsku dla dziecka około 8 lat o tym, jak działa AI. Trzy etapy: reguła, dane, trening i test. Bez serwera, kont, analityki i żywego AI.

- `robot.js` — zwierzęta jako liczby i klasyfikator: najbliższy przykład, przy sprzecznych przykładach „nie wiem”.
- `app.js` — mapa, etapy, pomoc „?”, pomiary A/B (`#pomiar-a`, `#pomiar-b`), wszystkie etapy otwarte: `#wszystko`.
- `sfx.js` — dźwięki z Web Audio.
- `lines.js` → `tools/audio.py` → `audio/*.mp3`. Po zmianie tekstu nagraj ponownie.
- `rodzic.html` — strona dla dorosłych, wyniki z tego urządzenia.

Gra: https://vitalikryzhenkous.github.io/naucz-robota/ · dla dorosłych: https://vitalikryzhenkous.github.io/naucz-robota/rodzic.html

Uruchomienie: `python3 -m http.server`, potem http://localhost:8000. Testy: `npm test`.

W repozytorium nie ma i nie może być danych osobowych: imion, zdjęć, nagrań głosu.

Obrazki: Fluent Emoji (Microsoft, MIT). Głosy: Piper `gosia` i `darkman`, zbiory CC0; modele dostrojone z głosu `lessac`, przed użyciem komercyjnym sprawdź licencję.
