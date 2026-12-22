# Naucz robota

Gra głosowa po polsku dla dziecka około 8 lat. Dziecko uczy robota, łapie jego błędy i decyduje, co zostaje dla człowieka. Bez serwera, kont, analityki i żywego AI.

- `robot.js` — klasyfikator: najbliższa pokazana karta. Cechy kart i wagi ustawione ręcznie.
- `app.js` — lekcja 1 i pomiary A/B (`#pomiar-a`, `#pomiar-b`).
- `lines.js` → `tools/audio.py` → `audio/*.mp3`. Po zmianie tekstu nagraj ponownie.
- `rodzic.html` — strona dla dorosłych, wyniki z tego urządzenia.

Uruchomienie: `python3 -m http.server`, potem http://localhost:8000. Testy: `npm test`.

W repozytorium nie ma i nie może być danych osobowych: imion, zdjęć, nagrań głosu.

Obrazki: Fluent Emoji (Microsoft, MIT). Głosy: Piper `gosia` i `darkman`, zbiory CC0; modele dostrojone z głosu `lessac`, przed użyciem komercyjnym sprawdź licencję.
