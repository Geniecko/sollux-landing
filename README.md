# Sollux landing

Jednostronicowy landing sklepu z lampami SOLLUX: Hero ze Sliderem i animowanymi Lampami, Wartości, cztery Kafelki z Mockupami, Sekcja shader z tłem w WebGL i Stopka. Strona jest statyczna (Astro SSG) i ma pełne RWD od 360 do 2560 px.

Źródła, które opisują stronę:

- `docs/design/README.md`: zamrożony projekt z Figmy (wymiary, kolory, typografia, treści, assety), warstwy w `docs/design/snapshot/`, rendery w `docs/design/render/`. Wzorzec pixel-perfect to 1920 × 1080; mniejsze i większe szerokości zaprojektowano według reguł z planu;
- `docs/brief.md`: zasady ogólne (animacje, easing) i zachowanie każdej sekcji;
- `docs/plan.md`: decyzje techniczne, RWD, dostępność, wydajność i odłożone decyzje;
- `GLOSSARY.md`: nazwy pojęć (Nagłówek, Hero, Slajd, Lampa, Kafelek, Mockup, Sekcja shader…), których używają kod, tickety i ten plik.

## Stos

- **Astro 7** (SSG, `output: "static"`) i **Tailwind CSS 4** (tokeny w `@theme` w `src/styles/global.css`, domyślna paleta wyłączona).
- **Vanilla TypeScript** w `<script>` komponentów, bez frameworka UI i bibliotek animacji. Animacje w CSS, a Web Animations API tam, gdzie przebiegiem steruje JS (Pasek postępu, Lampy).
- **Shader w czystym WebGL** (WebGL 2, fallback WebGL 1, a bez WebGL statyczny gradient CSS).
- **Font Red Hat Display** przez Astro Fonts API: pobierany przy buildzie, serwowany z `dist/`, z preloadem i fallbackiem o dopasowanych metrykach.
- **Przeglądarki:** baseline Tailwind 4, czyli Safari 16.4+, Chrome 111+, Firefox 128+, bez polyfilli.

## Wymagania

- Node.js ≥ 22.23.4
- npm
- Dostęp do sieci przy buildzie: Astro Fonts API pobiera wtedy Red Hat Display z Google. W przeglądarce strona nie wysyła żądań do Google Fonts.

## Instalacja

```sh
npm install
```

Skrypty z Playwrightem (porównania wizualne, przegląd przeglądarek, axe, Lighthouse) potrzebują przeglądarek. Za pierwszym razem:

```sh
npx playwright install chromium          # visual, a11y, lighthouse
npx playwright install webkit firefox    # dodatkowo dla browsers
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

Docelowa domena `https://sollux.pl` jest ustawiona jako `site` w `astro.config.mjs`. Z niej powstają absolutne URL-e w canonical, Open Graph i danych strukturalnych oraz `sitemap-index.xml` i `robots.txt` w `dist/`. Przy innej domenie wystarczy zmienić `site`. Projekt nie ma deployu.

## Struktura katalogów

```
src/
  components/       komponenty Astro: HTML, CSS i <script>, który tylko podpina DOM
    seo/            canonical, Open Graph, karta Twittera, JSON-LD
    ui/             Container (Kontener 1600), Button, IconButton
    header/         Nagłówek, panel menu mobilnego, wyszukiwarka
    hero/           Hero, Scena, Lampa, Pasek postępu, Badge Trustmate
    benefits/       Wartości
    tiles/          Kafelki, Kafelek i Mockupy (THORO, Konfigurator, Katalog, SOLLUX SMART)
    shader/         Sekcja shader
    footer/         Stopka: kolumny linków i dolna część
  scripts/          logika kliencka, jeden folder na funkcję, w miarę możliwości bez DOM
    header/         menu mobilne (+ test)
    slider/         stan i autoplay Slidera (+ test), swipe, podpięcie do Hero
    lamps/          animacja Lamp
    shader/         renderer WebGL, shadery GLSL, parametry, fallback CSS
  utils/            helpery używane przez co najmniej dwa moduły (prefers-reduced-motion)
  styles/           global.css (@theme, @utility, style bazowe) i test tokenów
  layouts/          Layout.astro: <head>, skip link, <main>
  pages/            index.astro, robots.txt.ts
  assets/           obrazy i ikony z Figmy (polskie nazwy plików)
public/             favicon.svg
tests/
  preview.ts        build + astro preview, wspólne dla skryptów poniżej
  visual/           porównania z renderami Figmy (npm run visual)
  browsers/         przegląd w Chromium, WebKit i Firefox (npm run browsers)
  a11y/             audyt axe (npm run a11y)
  lighthouse/       Lighthouse mobile i desktop (npm run lighthouse)
docs/
  brief.md          brief z Figmy
  plan.md           plan i decyzje
  design/           snapshot designu, rendery, referencje
  agents/           zasady pracy z issue trackerem dla agentów
```

Treści i linki są w kodzie na sztywno, jako tablice we frontmatterze komponentu, który ich używa. Linki to atrapy `#`, a wyszukiwarka to formularz bez akcji.

## Skrypty

| Polecenie              | Co robi                                                           | CI  |
| ---------------------- | ----------------------------------------------------------------- | --- |
| `npm run dev`          | serwer deweloperski                                               |     |
| `npm run build`        | statyczna strona w `dist/`                                        | tak |
| `npm run preview`      | serwuje `dist/`                                                   |     |
| `npm run lint`         | ESLint                                                            | tak |
| `npm run lint:fix`     | ESLint z automatycznymi poprawkami                                |     |
| `npm run format`       | Prettier: formatuje pliki                                         |     |
| `npm run format:check` | Prettier: tylko sprawdza formatowanie                             | tak |
| `npm run check`        | `astro check`: typy w plikach `.astro` i TypeScript               | tak |
| `npm test`             | Vitest: testy `*.test.ts` w `src/` (jednorazowe przejście)        | tak |
| `npm run visual`       | porównanie Sekcji z renderami Figmy przy 1920 × 1080              |     |
| `npm run browsers`     | przegląd w Chromium, WebKit i Firefox przy szerokościach 360–2560 |     |
| `npm run a11y`         | audyt axe                                                         |     |
| `npm run lighthouse`   | Lighthouse mobile i desktop, próg 95                              |     |

CI (GitHub Actions, `.github/workflows/ci.yml`) uruchamia przy każdym PR i pushu do `main` kolejno: `lint`, `format:check`, `check`, `build` i `test`. Skrypty z Playwrightem działają lokalnie, nie w CI.

## Testy

Vitest testuje logikę bez przeglądarki:

- `src/scripts/slider/slider.test.ts`: Slider na fake timerach (pętla, autoplay co 3 s, pauza i wznowienie, tryb bez autoplayu);
- `src/scripts/header/mobile-menu.test.ts`: menu mobilne (otwieranie, zamykanie, `aria-expanded`, powrót focusu);
- `src/styles/global.test.ts`: tokeny z `@theme` mają wartości z designu, a domyślna paleta Tailwind nie generuje CSS.

Wygląd i zachowanie w przeglądarce sprawdzają skrypty z Playwrightem opisane niżej. Każdy bez `--url` sam buduje stronę i uruchamia `astro preview` na własnym porcie, a z `--url` działa na już uruchomionym serwerze. Najlepiej podawać `npm run preview`, bo serwer deweloperski dokłada pasek narzędzi Astro.

### Porównania wizualne

`npm run visual` robi zrzut Sekcji strony przy 1920 × 1080 i porównuje go piksel po pikselu z renderem z Figmy w `docs/design/render/`. Przed zrzutem emuluje `prefers-reduced-motion: reduce`, więc Slider i shader stoją.

```sh
npm run visual                    # wszystkie oznaczone Sekcje na stronie
npm run visual -- hero stopka     # tylko wskazane Sekcje
npm run visual -- hero --url http://localhost:4321/   # na już działającym serwerze
```

Bez `--url` skrypt używa portu 4329.

#### Oznaczanie Sekcji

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

#### Wynik

Pliki trafiają do `tests/visual/output/` (katalog jest w `.gitignore`):

- `<sekcja>.actual.png`: zrzut Sekcji;
- `<sekcja>.diff.png`: różnice zaznaczone na czerwono; gdy rozmiary się różnią, cały obszar poza częścią wspólną też jest czerwony;
- `<sekcja>.json`: rozmiary zrzutu i renderu, liczba różnych pikseli i ich procent.

Procent różnych pikseli jest też wypisywany w konsoli. Próg ok. 3% jest orientacyjny i nie blokuje: fonty zawsze renderują się trochę inaczej, więc rozstrzyga przegląd wzrokowy. Diffy służą do sprawdzenia lokalnie i nie trafiają do PR. Hero różni się od renderu bardziej niż inne Sekcje, bo tło Slajdu 1 nie ma skały (patrz „Świadome odstępstwa od designu”).

### Przegląd przeglądarek

`npm run browsers` otwiera zbudowaną stronę w Chromium, WebKit (silnik Safari) i Firefox z Playwrighta i dla każdej przeglądarki:

- przy szerokościach 360, 768, 1024, 1280, 1536, 1920 i 2560 px robi zrzut całej strony (z `prefers-reduced-motion: reduce`) i sprawdza układ: strona nie jest szersza niż okno, żaden Kontener nie przekracza 1600 px, a Hero, Sekcje i Stopka zajmują całą szerokość;
- sprawdza interakcje: menu mobilne (otwarcie, blokada przewijania tła, zamknięcie przez Esc i kliknięcie linku, powrót focusu na hamburger), swipe Slidera z emulacją dotyku, hover Nagłówka i Kafelka, start i ruch shadera oraz fallback CSS, gdy przeglądarka nie daje kontekstu WebGL.

Kończy się błędem, jeśli któreś sprawdzenie nie przejdzie.

```sh
npm run browsers                                   # build + astro preview na porcie 4333
npm run browsers -- webkit firefox                 # tylko wskazane przeglądarki
npm run browsers -- --url http://localhost:4321/   # na już działającym serwerze
```

Zrzuty trafiają do `tests/browsers/output/<przeglądarka>/` (katalog jest w `.gitignore`): `<szerokość>.png` dla całej strony oraz stany interakcji (`menu-open`, `slide-2`, `header-hover`, `tile-hover`, `shader`, `shader-fallback`). Zrzuty ogląda się wzrokowo; skrypt nie porównuje ich ze sobą.

Swipe w Chromium przechodzi przez prawdziwe zdarzenia dotyku (CDP), więc bierze w nim udział `touch-action`. WebKit i Firefox w Playwrighcie umieją tylko stuknąć, więc tam gest to zdarzenia `pointerdown` / `pointerup` typu `touch` wysłane na Hero.

Playwright WebKit to silnik Safari, ale nie sama przeglądarka Safari ani iOS. Przed wydaniem warto przejrzeć stronę na prawdziwym iPhonie i w Safari na macOS.

### Audyt dostępności

`npm run a11y` uruchamia axe (`@axe-core/playwright`) na zbudowanej stronie przy szerokościach 360, 768, 1024, 1280 i 1920 px: na Slajdzie 1, na Slajdzie 2 i (poniżej 1280 px) z otwartym menu mobilnym. Sprawdza reguły WCAG 2.2 A/AA i best practices, wypisuje naruszenia z selektorami i kończy się błędem, jeśli jakieś znajdzie.

```sh
npm run a11y                                  # build + astro preview na porcie 4331
npm run a11y -- --url http://localhost:4321/  # na już działającym serwerze
```

axe nie ocenia kontrastu tekstu na obrazach i gradientach (Hero, Kafelki, Sekcja shader) i zgłasza go jako „incomplete”. Te miejsca są zmierzone ręcznie, a wyniki i wyjątki są w `docs/plan.md`, w sekcji „Dostępność”.

### Lighthouse

`npm run lighthouse` mierzy zbudowaną stronę Lighthouse'em dwa razy: w profilu mobile (domyślny, emulacja średniego telefonu i wolnego 4G) i desktop. Wypisuje wyniki kategorii i metryki (FCP, LCP, TBT, CLS, Speed Index) i kończy się błędem, gdy któraś kategoria ma mniej niż 95. Pełne raporty HTML trafiają do `tests/lighthouse/output/` (katalog jest w `.gitignore`).

```sh
npm run lighthouse                                  # build + astro preview na porcie 4332
npm run lighthouse -- --url http://localhost:4321/  # na już działającym serwerze
```

## Świadome odstępstwa od designu

Figma ma tylko widok 1920 px. Układy węższe i szersze (RWD od 360 do 2560 px) zaprojektowano według reguł z `docs/plan.md`, sekcja „RWD”. Powyżej 1920 px treść zostaje w Kontenerze 1600, a Hero i tła Sekcji idą na całą szerokość. Poza tym strona celowo różni się od Figmy w tych miejscach:

- **Tło Slajdu 1 bez skały.** W Figmie baner to jedno zdjęcie z wtopionymi Lampami i skałą, z którego nie da się wyciągnąć samego tła. Tymczasowo tłem jest gradient spróbkowany z oryginału, a Lampy to osobne elementy na Scenie. Tło to jedna warstwa, którą można podmienić, gdy grafik dostarczy plik; potem trzeba zmierzyć kontrast Nagłówka i treści Hero na nowym tle.
- **Poprawione literówki.** „Współpraca” zamiast „Wpsółpraca” w Stopce i „Pobierz aplikację na telefon” zamiast „aplikacje” w Kafelku SOLLUX SMART.
- **Tekst Sekcji shader w HTML.** W Figmie tytuł, przycisk i podpis są wtopione w obraz. Na stronie to prawdziwy tekst i standardowy żółty przycisk nad animowanym tłem, a wymiary pochodzą z pomiaru renderu (±1–2 px). Przycisk ma 51 px wysokości zamiast 56 px z renderu, tak jak pozostałe przyciski. Tło to shader WebGL według briefu, a bez WebGL statyczny gradient CSS w tych samych kolorach.
- **Przyciemnienie Slajdu 2.** Białe Menu i logo miały na zdjęciu wnętrza kontrast ok. 2:1. U góry Slajdu 2 leży czarny gradient 55% → 0 na wysokości 200 px, jako część Slajdu (przenika się razem z nim). Najsłabszy piksel pod Nagłówkiem daje teraz 4.8:1.
- **Brak przycisku pauzy Slidera.** Nie ma go w designie. Autoplay zatrzymuje się, gdy przycisk myszy jest wciśnięty na Hero, i na ukrytej karcie, a przy `prefers-reduced-motion` jest wyłączony. Świadomie akceptujemy, że to jest na granicy WCAG 2.2.2 (Pauza, zatrzymanie, ukrycie).
- **SEO i meta.** Figma ich nie obejmuje. Strona ma `lang="pl"`, `title`, `description`, `theme-color`, favicon z litery „S”, canonical, Open Graph z obrazem 1200 × 630 ze Slajdu 2, kartę Twittera, `sitemap-index.xml` z `robots.txt` oraz JSON-LD `Organization` (dane ze Stopki) i `WebSite`. Pominięte są `sameAs` i `SearchAction`, bo linki social media i wyszukiwarka to atrapy; wracają, gdy dostaną prawdziwe adresy.
- **Hover żółtego przycisku.** Brief opisuje tylko hover czarnego przycisku. Żółty jaśnieje w ten sam sposób (warstwa `white/20`, 200 ms), żeby każdy przycisk reagował na kursor.
- **Podkreślenie linków tekstowych na hover** (Menu, kolumny Stopki, telefon i e-mail), bo bez niego link nie różnił się od tekstu.
- **Siatka Kafelków od 1280 px.** Asymetryczna siatka z designu zaczyna się od `xl`, a nie od `lg`. Przy 1024–1279 px Kafelki były tak wąskie, że tekst wchodził na Mockupy i tracił kontrast, więc tam Kafelki stoją w jednej kolumnie.
- **Nagłówek bez dropdownów.** Chevrony przy „Lampy”, „Kolory” i „Pomieszczenia” są dekoracyjne.

## Znane ograniczenia

- **Kontrast tekstu na obrazach zostaje jak w Figmie.** Część tekstu z designu nie spełnia WCAG AA (nadtytuł i tytuł Hero, Kafelki THORO i Konfigurator, Badge Trustmate i inne). Poprawki zostały sprawdzone i cofnięte, bo zmiany kolorów i warstw należą do grafika. Pomiary są w `docs/plan.md` („Dostępność”), a sprawdzone rozwiązania w issue #20.
- **Lampy w PNG 1x** są miękkie na ekranach retina. Rozwiązanie: rendery 2x od grafika.
- **Pierścień focusu po otwarciu menu w WebKit.** `showModal()` przenosi focus na przycisk „Zamknij menu”. W Playwright WebKit ten przycisk pokazuje wtedy pierścień focusu, także po kliknięciu i stuknięciu; Chromium i Firefox pokazują go tylko przy obsłudze klawiaturą. To heurystyka `:focus-visible` silnika, nie kod strony. Najpewniej tak samo zachowa się Safari, które nie przenosi focusu na kliknięty przycisk, ale nie zostało to sprawdzone na prawdziwym urządzeniu. Po zamknięciu menu pierścień nie zostaje w żadnym silniku, więc Nagłówek nie zostaje biały.
