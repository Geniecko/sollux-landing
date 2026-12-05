# Sollux landing

Jednostronicowy landing sklepu z lampami SOLLUX w Astro (SSG) i Tailwind CSS 4. Strona powstaje według zamrożonego projektu z Figmy (`docs/design/`), briefu (`docs/brief.md`) i planu (`docs/plan.md`).

## Wymagania

- Node.js ≥ 22.23.4
- npm
- Dostęp do sieci przy buildzie: Astro Fonts API pobiera wtedy Red Hat Display z Google i serwuje go z `dist/`. W przeglądarce strona nie wysyła żądań do Google Fonts.

## Instalacja

```sh
npm install
```

## Serwer deweloperski

```sh
npm run dev
```

Strona działa pod `http://localhost:4321`.

Serwer można też uruchomić w tle i zarządzać nim poleceniami Astro:

```sh
npx astro dev --background   # start w tle
npx astro dev status         # czy działa i pod jakim adresem
npx astro dev logs           # logi (z --follow na bieżąco)
npx astro dev stop           # zatrzymanie
```

## Build i podgląd

```sh
npm run build     # statyczna strona w dist/
npm run preview   # serwuje dist/ pod http://localhost:4321
```

Docelowa domena `https://sollux.pl` jest ustawiona jako `site` w `astro.config.mjs`. Z niej powstają absolutne URL-e w canonical, Open Graph i danych strukturalnych oraz `sitemap-index.xml` i `robots.txt` w `dist/`. Przy innej domenie wystarczy zmienić `site`.

## Jakość kodu

| Polecenie              | Co robi                                                    |
| ---------------------- | ---------------------------------------------------------- |
| `npm run lint`         | ESLint                                                     |
| `npm run lint:fix`     | ESLint z automatycznymi poprawkami                         |
| `npm run format`       | Prettier: formatuje pliki                                  |
| `npm run format:check` | Prettier: tylko sprawdza formatowanie                      |
| `npm run check`        | `astro check`: typy w plikach `.astro` i TypeScript        |
| `npm test`             | Vitest: testy `*.test.ts` w `src/` (jednorazowe przejście) |

CI (GitHub Actions, `.github/workflows/ci.yml`) uruchamia przy każdym PR i pushu do `main` kolejno: `lint`, `format:check`, `check`, `build` i `test`.

## Porównania wizualne

`npm run visual` robi zrzut Sekcji strony przy 1920 × 1080 i porównuje go piksel po pikselu z renderem z Figmy w `docs/design/render/`. Przed zrzutem emuluje `prefers-reduced-motion: reduce`, więc Slider i shader stoją. Działa lokalnie, nie w CI.

Za pierwszym razem pobierz przeglądarkę:

```sh
npx playwright install chromium
```

Uruchomienie:

```sh
npm run visual                    # wszystkie oznaczone Sekcje na stronie
npm run visual -- hero stopka     # tylko wskazane Sekcje
npm run visual -- hero --url http://localhost:4321/   # na już działającym serwerze
```

Bez `--url` skrypt sam buduje stronę i uruchamia na czas porównania `astro preview` na porcie 4329. Z `--url` porównuje stronę spod podanego adresu; najlepiej `npm run preview`, bo serwer deweloperski dokłada pasek narzędzi Astro.

### Oznaczanie Sekcji

Element Sekcji dostaje atrybut `data-visual` z kluczem renderu. Na stronie każdy klucz występuje najwyżej raz.

| `data-visual`      | Render                                              |
| ------------------ | --------------------------------------------------- |
| `hero`             | `docs/design/render/sekcja_01_hero.png`             |
| `wartosci-kafelki` | `docs/design/render/sekcja_02_wartosci_kafelki.png` |
| `shader`           | `docs/design/render/sekcja_03_shader.png`           |
| `stopka`           | `docs/design/render/sekcja_04_stopka.png`           |

Wartości i Kafelki leżą w jednej Sekcji i mają jeden wspólny render, więc atrybut `data-visual="wartosci-kafelki"` dostaje element całej Sekcji, a nie Wartości ani Kafelki osobno.

```astro
<section data-visual="wartosci-kafelki">
  <Benefits />
  <Tiles />
</section>
```

### Wynik

Pliki trafiają do `tests/visual/output/` (katalog jest w `.gitignore`):

- `<sekcja>.actual.png`: zrzut Sekcji;
- `<sekcja>.diff.png`: różnice zaznaczone na czerwono; gdy rozmiary się różnią, cały obszar poza częścią wspólną też jest czerwony;
- `<sekcja>.json`: rozmiary zrzutu i renderu, liczba różnych pikseli i ich procent.

Procent różnych pikseli jest też wypisywany w konsoli. Próg ok. 3% jest orientacyjny i nie blokuje: fonty zawsze renderują się trochę inaczej, więc rozstrzyga przegląd wzrokowy.

## Audyt dostępności

`npm run a11y` uruchamia axe (`@axe-core/playwright`) na zbudowanej stronie przy szerokościach 360, 768, 1024, 1280 i 1920 px: na Slajdzie 1, na Slajdzie 2 i (poniżej 1280 px) z otwartym menu mobilnym. Sprawdza reguły WCAG 2.2 A/AA i best practices, wypisuje naruszenia z selektorami i kończy się błędem, jeśli jakieś znajdzie. Działa lokalnie, nie w CI, i potrzebuje Chromium z Playwrighta (patrz wyżej).

```sh
npm run a11y                                  # build + astro preview na porcie 4331
npm run a11y -- --url http://localhost:4321/  # na już działającym serwerze
```

axe nie ocenia kontrastu tekstu na obrazach i gradientach (Hero, Kafelki, Sekcja shader) i zgłasza go jako „incomplete”. Te miejsca są zmierzone ręcznie, a wyniki i wyjątki są w `docs/plan.md`, w sekcji „Dostępność”.

## Lighthouse

`npm run lighthouse` mierzy zbudowaną stronę Lighthouse'em dwa razy: w profilu mobile (domyślny, emulacja średniego telefonu i wolnego 4G) i desktop. Wypisuje wyniki kategorii i metryki (FCP, LCP, TBT, CLS, Speed Index) i kończy się błędem, gdy któraś kategoria ma mniej niż 95. Pełne raporty HTML trafiają do `tests/lighthouse/output/` (katalog jest w `.gitignore`). Działa lokalnie, nie w CI.

```sh
npm run lighthouse                                  # build + astro preview na porcie 4332
npm run lighthouse -- --url http://localhost:4321/  # na już działającym serwerze
```
