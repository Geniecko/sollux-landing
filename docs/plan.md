# Plan: Sollux landing

Plan budowy landingu SOLLUX w Astro (SSG) + Tailwind CSS 4, uzgodniony na sesji 2026-12-04. Służy jako wejście do rozbicia na tickety (GitHub Issues). Jest samowystarczalny: kto go czyta, nie potrzebuje historii rozmowy.

Źródła, które obowiązują razem z tym planem:

- `docs/brief.md`: zasady ogólne, zachowania sekcji, rozstrzygnięcia;
- `docs/design/README.md`: wszystkie wartości designu (wymiary, kolory, typografia, treści, assety), warstwy w `docs/design/snapshot/`, rendery w `docs/design/render/`;
- `GLOSSARY.md`: nazwy pojęć (Nagłówek, Menu, Hero, Slajd, Scena, Lampa, Pasek postępu, Wartości, Kafelek, Mockup, Gradient wygaszający, Sekcja shader, Stopka). W ticketach i w kodzie używamy tych nazw.

## Decyzje

### Zakres

- **Pełne RWD od 360 do 2560 px.** Figma ma tylko 1920; 1920 × 1080 to wzorzec pixel-perfect. Widoki poniżej projektujemy sami według reguł z sekcji „RWD”. Powyżej 1920 treść zostaje w Kontenerze 1600, Hero i tła sekcji idą na całą szerokość.
- **Bez deployu.** README opisuje, jak zainstalować, uruchomić, zbudować i przetestować projekt lokalnie.
- **Literówki z Figmy poprawiamy:** „Współpraca” (nie „Wpsółpraca”), „Pobierz aplikację na telefon” (nie „aplikacje”).
- **Tło Slajdu 1:** tymczasowo gradient z `docs/design/README.md` (bez skały z renderu). Tło to osobna warstwa, do podmiany bez zmian w strukturze. Lampy są w PNG 1x (372–470 px szerokości), co akceptujemy.
- **Treści i linki są w kodzie na sztywno**, jako tablice we frontmatterze jedynego komponentu, który ich używa. Bez `src/data/` i bez Content Collections. Linki to atrapy `#`. Wyszukiwarka to `<form role="search">` bez akcji.

### Stos

- **Vanilla TS** w `<script>` komponentów Astro. Bez frameworka UI i bez bibliotek animacji. Jeśli kod zrobi się zbyt złożony, rozważamy dodanie biblioteki osobną decyzją.
- **Animacje w CSS** (transitions, keyframes). Web Animations API tylko tam, gdzie JS musi sterować przebiegiem.
- **Shader w czystym WebGL** (WebGL 2, fallback WebGL 1, fallback statyczny gradient CSS): fragment shader na pełnoekranowym trójkącie, bez three.js i OGL.
- **Font:** Red Hat Display przez Astro Fonts API (provider Google, self-hosting przy buildzie, preload, fallback z dopasowanymi metrykami). Wagi 500 i 700, subsety `latin` i `latin-ext`. Bez linku do CDN Google Fonts.
- **Przeglądarki:** baseline Tailwind 4, czyli Safari 16.4+, Chrome 111+, Firefox 128+. Bez polyfilli. Wolno używać `<dialog>`, `:has()`, container queries i jednostek `svh`.

### Tokeny (Tailwind `@theme` w `src/styles/global.css`)

- **Kolory:** resetujemy domyślną paletę (`--color-*: initial`); zostają tylko kolory z designu. Proponowane nazwy:

  | Token               | Wartość   | Uwagi                                                  |
  | ------------------- | --------- | ------------------------------------------------------ |
  | `ink`               | `#101011` | tytuły na jasnym tle, czarne przyciski, ikony Wartości |
  | `body`              | `#1E1E1E` | opisy, linki w Stopce, tekst na żółtym przycisku       |
  | `white`             | `#FFFFFF` |                                                        |
  | `accent`            | `#F2BF25` | CTA, aktywny segment Paska postępu                     |
  | `line`              | `#E7E7E7` | obramowania, linie, ikony strzałek; `line/50` w pasku  |
  | `ink-hover`         | `#4A4A4A` | hover czarnego przycisku (z briefu)                    |
  | `tile-configurator` | `#72A3F3` |                                                        |
  | `tile-catalog`      | `#FDF8EB` |                                                        |
  | `tile-smart`        | `#E8E4DF` |                                                        |
  | `configurator-ring` | `#C7DCFF` |                                                        |

  Przezroczystości robimy modyfikatorami (`bg-ink/20`, `bg-ink/40`, `bg-line/50`). Siedem próbek kolorów z Kafelka Konfigurator i kolory shadera to dane swoich komponentów, nie tokeny.

- **Font:** resetujemy `--font-*`; `--font-sans` wskazuje na Red Hat Display.
- **Typografia:** semantyczne tokeny `--text-<nazwa>` z `--line-height` i `--font-weight`, więc jedna klasa ustawia rozmiar, interlinię i wagę. Kolor nadajemy osobno (T9 i T11 różnią się tylko kolorem). `clamp()` między szerokością 360 a 1920 mają tylko style display. Nazwy nie mogą się pokrywać z nazwami kolorów, bo oba typy tokenów dają klasy `text-*`.

  | Token            | Styl z designu | Waga | Rozmiar / LH | Płynnie |
  | ---------------- | -------------- | ---- | ------------ | ------- |
  | `hero`           | T1             | 700  | 56 / 100%    | 36 → 56 |
  | `shader-title`   | pomiar         | 700  | 52 / 110%    | 32 → 52 |
  | `tile-title`     | T9, T11        | 700  | 32 / 110%    | 24 → 32 |
  | `subtitle`       | T3, T7         | 700  | 21 / 110%    | 18 → 21 |
  | `lead`           | T0             | 500  | 16 / 120%    | nie     |
  | `shader-caption` | pomiar         | 500  | 16 / 130%    | nie     |
  | `button`         | T2, T10        | 700  | 16 / 120%    | nie     |
  | `nav`            | T5             | 700  | 14 / 120%    | nie     |
  | `caption`        | T8             | 500  | 14 / 120%    | nie     |
  | `label`          | T6, T12        | 700  | 13 / 110%    | nie     |
  | `small`          | T4, T13        | 500  | 13 / 110%    | nie     |
  | `fine`           | T14            | 500  | 12 / 110%    | nie     |

- **Easing i czasy:** domyślne `ease-in-out` w Tailwind 4 to już `cubic-bezier(0.4, 0, 0.2, 1)` z briefu, a `ease-out` (`cubic-bezier(0, 0, 0.2, 1)`) obsługuje powiększenia. Czasy podajemy klasami `duration-200`, `duration-250`, `duration-500`, `duration-600`, `duration-800`.
- **Spacing, radiusy, breakpointy:** domyślne. Radiusy 4, 24 i 100 to `rounded-sm`, `rounded-3xl` i `rounded-full`. Breakpointy: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536.

### RWD

- **Nagłówek:**
  - od 1536 px pełny, jak w Figmie;
  - 1280–1535 px skrócony: gapy 32 zamiast 64, „Stwórz swoją lampę” jako sama ikona, węższa wyszukiwarka;
  - poniżej 1280 px pasek z hamburgerem, logo, kontem i koszykiem. Panel to natywny `<dialog>` otwierany przez `showModal()` (focus trap, Esc i inert tła za darmo); w panelu są wyszukiwarka, Menu i „Stwórz swoją lampę”. Pasek jest przezroczysty nad Hero, a biały, gdy panel jest otwarty.
  - Chevrony przy „Lampy”, „Kolory” i „Pomieszczenia” są dekoracyjne, bez dropdownów.
  - Nagłówek leży absolutnie nad Hero i przewija się ze stroną (bez sticky).
- **Hero:**
  - na każdej szerokości wysokość co najmniej `100svh` (`min-height`, żeby na niskich ekranach w poziomie treść nie była ucinana), czyli dokładnie 1080 przy 1920 × 1080;
  - od `lg` Scena 16:9 jest dopasowana jak `cover`, Lampy stoją w procentach Sceny (tabela w `docs/design/README.md`). Treść Hero dostaje boczny padding co najmniej 136 px, żeby nie wchodzić pod strzałki, które stoją 72 px od krawędzi;
  - poniżej `lg` treść zakotwiczona na dole, Scena w górnej części przycięta do obszaru Lamp;
  - poniżej `md` bez strzałek: zostaje swipe i klikalny Pasek postępu z powiększonym polem kliknięcia. Badge Trustmate wchodzi pod CTA, w przepływ treści.
- **Wartości:**
  - od `lg` 5 kolumn;
  - `md`–`lg` 3 kolumny (3 + 2);
  - poniżej `md` 1 kolumna w układzie poziomym: ikona po lewej, tytuł i podpis po prawej.
- **Kafelki:**
  - od `xl` asymetryczna siatka z designu (648 / 936, w drugim rzędzie odwrócona). Wysokość wynika z szerokości (proporcje z Figmy), a pozycje warstw Mockupu liczymy w procentach Kafelka, więc całość skaluje się razem;
  - poniżej `xl` 1 kolumna: od `md` proporcja 936:518, poniżej `md` stała wysokość ok. 480 px z Mockupem w górnej części i tekstem na dole.
  - Siatka startowała od `lg`, ale przy 1024–1279 px Kafelki są tak wąskie, że tekst wchodził na Mockupy (iPad, telefon, pierścień) i tracił kontrast. Przeniesiona na `xl` w #9.
- **Sekcja shader:** od `lg` wysokość proporcjonalna do 1920 × 835, ale nie mniejsza niż 640 px; poniżej `lg` `min-height` ok. 560 px. Tekst zawsze wyśrodkowany w obu osiach.
- **Stopka:**
  - poniżej `md` kolumny linków to akordeon na `<details>` / `<summary>` (bez JS), logo i social media na górze;
  - `md`–`xl` kolumny w zawijanej siatce;
  - dolna część („Płatności i dostawy”, „Nagrody”, „Nasze sklepy”) poniżej `lg` w stosie, z liniami poziomymi zamiast pionowych;
  - pasek dolny zawija się do kilku wierszy, a linia znika.
- Układy mobilne Wartości i Stopki można po implementacji dopracować skillem `ui-ux-pro-max`. Decyduje o tym właściciel projektu.

### Animacje i wydajność

- **Reguła z briefu:** animujemy tylko `transform` i `opacity`. Jedyny wyjątek (rozstrzygnięcie w `docs/brief.md`) to `transition: color` tekstu, ikon i logo w Nagłówku. Tła Nagłówka i czarnego przycisku zmieniają się przez warstwę z `opacity`.
- **Hover:**
  - Nagłówek: włącza go hover całego Nagłówka, tylko przy `@media (hover: hover)`, albo widoczny focus w Nagłówku (`:has(:focus-visible)`, zawsze). Nie `:focus-within`: stuknięty link i hamburger po zamknięciu menu zostają z focusem, więc na dotyku pasek zostałby biały;
  - Kafelek: Mockup skaluje się jako całość, razem z Gradientami wygaszającymi; tło i tekst Kafelka stoją. Działa tylko przy `(hover: hover)`.
  - Żółty przycisk: jaśnieje jak czarny, przez warstwę `white/20` z `opacity`, 200 ms ease-in-out, na hover samego przycisku. Brief go nie opisuje; dodany w #9, żeby każdy przycisk reagował na kursor.
  - Linki tekstowe (Menu w Nagłówku i w panelu mobilnym, kolumny Stopki, telefon i e-mail): podkreślenie na hover, bez animacji. Dodane w #9, bo wcześniej link nie różnił się od tekstu.
- **Wydajność skalowania Mockupu:** warstwa Mockupu musi być osobną warstwą kompozytora. Obrazy dostają rozmiary dopasowane do wyświetlania (`astro:assets` z `widths` / `sizes`, z zapasem na `scale(1.1)` i DPR 2). Przed zamknięciem fazy 3 sprawdzamy w panelu Performance, że hover nie wywołuje paintu w każdej klatce, także przy maskach w Kafelku SOLLUX SMART.
- **Slider:**
  - treść Hero jest wspólna dla Slajdów;
  - działa w pętli; strzałki i segmenty Paska postępu przełączają Slajd i resetują pasek;
  - autoplay pauzuje tylko wtedy, gdy przycisk myszy jest wciśnięty na Hero, i na ukrytej karcie; hover i focus go nie zatrzymują (decyzja właściciela projektu po #9);
  - bez przycisku pauzy (nie ma go w designie; świadomie akceptujemy, że to jest na granicy WCAG 2.2.2).
- **Shader:**
  - inicjalizacja przy zbliżeniu do viewportu;
  - pauza poza ekranem i na ukrytej karcie;
  - DPR ograniczony do 1.5–2;
  - fallback na statyczny gradient CSS;
  - parametry (kolory, tempo, kąt smug) w jednym pliku.
- **`prefers-reduced-motion`:**
  - Slider: bez autoplayu; zostaje crossfade opacity, znika skalowanie 1.05 → 1;
  - Kafelki: Mockup się nie skaluje, kolor przycisku nadal się zmienia;
  - shader: pojedyncza statyczna klatka;
  - Lampy: statyczne;
  - Nagłówek: bez zmian.

### Dostępność (poziom bazowy)

- `lang="pl"`, skip link „Przejdź do treści”, landmarki (`header`, `nav`, `main`, `footer`).
- `<main>` ma `tabindex="-1"`, więc skip link przenosi do niego focus (nie tylko przewija). Wyjątek od focus ringu: `main` nie pokazuje obrysu, bo nie jest elementem interaktywnym, a ramka wokół całej treści tylko by przeszkadzała; następny Tab trafia na pierwszy link w treści.
- Focus ring wszędzie: `outline: 2px solid currentColor; outline-offset: 2px`.
  - Wyjątek: przyciski z wypełnieniem (`Button`) dostają kolor pierścienia dobrany tak, żeby był widoczny na tle, na którym stoją, bo `currentColor` to kolor tekstu na wypełnieniu. Czarny przycisk ma pierścień `ink` (biały zniknąłby na jasnych Kafelkach), żółty ma `accent` (ciemny `body` ginąłby na Hero i w Sekcji shader).
  - Wyjątek: strzałki i segmenty Paska postępu leżą na Slajdach, które bywają jasne i ciemne, więc żaden pojedynczy kolor nie daje 3:1 na obu. Mają dwukolorowy pierścień (utility `focus-ring-two-tone`): biały obrys i ciemny `ink` w szczelinie między obrysem a elementem.
- Slider:
  - `role="region"` z `aria-roledescription="karuzela"` i etykietą;
  - `aria-live="off"`, bo zmienia się sam;
  - strzałki i segmenty paska mają `aria-label`.
- Teksty alternatywne:
  - Lampy, Mockupy i zdjęcie THORO są dekoracyjne obok tekstu, więc mają `alt=""`;
  - logotypy płatności, dostaw i nagród oraz flagi mają `alt` z nazwą;
  - przyciski z samą ikoną mają `aria-label`.
- Cele dotyku co najmniej 24 px albo z odstępem (WCAG 2.5.8): telefon i e-mail w pasku dolnym Stopki dzielą wiersze odstępem 12 px.
- **Kontrast tekstu na obrazach i gradientach** (audyt #9). axe nie ocenia tekstu na obrazach, więc mierzymy go sami: zrzut strony z ukrytym tekstem, najsłabszy piksel tła pod każdą linią tekstu, przy 360–2560 px i na obu Slajdach.
- **Świadome wyjątki od AA: zostajemy przy Figmie.** Części tekstu z designu brakuje kontrastu. Poprawki (ciemne gradienty pod tekstem, ciemniejsze tła, jaśniejszy tekst) zostały w #9 sprawdzone i cofnięte, bo właściciel zdecydował, że strona trzyma się Figmy, a zmiany kolorów i warstw należą do grafika. Przypadki, pomiary i sprawdzone rozwiązania opisuje #20. Wracamy do nich, gdy grafik może poprawić design, a najpóźniej przy wymianie tła Slajdu 1. Najsłabsze piksele:
  - Hero: nadtytuł 1.8:1 (próg 4.5:1), tytuł 1.5:1 (próg 3:1), na obu Slajdach;
  - Kafelek THORO: biały tekst na jasnej ścianie zdjęcia, 1.5:1;
  - Kafelek Konfigurator: biały na `#72A3F3`, 2.5:1;
  - Badge Trustmate (`ink/40`): 4.0:1;
  - podpis Sekcji shader (`line`) przy 360 px: 4.25:1;
  - Nagłówek na Slajdzie 1 (wyszukiwarka, „Stwórz swoją lampę”, „Promocje”): 4.2–4.47:1;
  - tytuł Kafelka SOLLUX SMART przy 1280 px: 2.95:1 (cienka krawędź telefonu za „ę”).

### Jakość

- **CI (GitHub Actions)** przy każdym PR: `lint`, `format:check`, `astro check`, `build`, testy Vitest.
- **Vitest** dla czystej logiki (Slider: stan, pętla, autoplay na fake timerach).
- **Porównanie wizualne (Playwright, lokalnie, nie w CI):**
  - zrzut sekcji przy 1920 × 1080 i diff z `docs/design/render/*.png`;
  - przed zrzutem emulujemy `prefers-reduced-motion: reduce` (stoi Slider i shader);
  - diff służy do sprawdzenia lokalnie i nie trafia do PR. Próg ok. 3% jest orientacyjny i nie blokuje: rozstrzyga przegląd wzrokowy, bo renderowanie fontów zawsze trochę się różni.
- **Domknięcie:** Lighthouse ≥ 95 we wszystkich kategoriach (na `astro preview`) i audyt axe.
- **Audyt axe (Playwright, lokalnie, nie w CI):** `npm run a11y` przy 360, 768, 1024, 1280 i 1920 px, na Slajdzie 1, Slajdzie 2 i z otwartym menu mobilnym; reguły WCAG 2.2 A/AA i best practices. Kończy się błędem przy każdym naruszeniu.
- **Lighthouse (lokalnie, nie w CI):** `npm run lighthouse`, profil mobile i desktop na `astro preview`; kończy się błędem, gdy kategoria ma mniej niż 95.
- **Przegląd przeglądarek (Playwright, lokalnie, nie w CI):** `npm run browsers` w Chromium, WebKit i Firefox przy 360, 768, 1024, 1280, 1536, 1920 i 2560 px: zrzuty całej strony, sprawdzenie układu (brak przewijania w poziomie, Kontener ≤ 1600, Sekcje na całą szerokość) i interakcji (menu mobilne, swipe z emulacją dotyku, hover Nagłówka i Kafelka, shader i jego fallback). Kończy się błędem przy każdym niezaliczonym sprawdzeniu. Dodany w #10.

### Workflow

- Plan rozbijamy na tickety w osobnej sesji, skillem to-tickets. Tickety to GitHub Issues w `Geniecko/sollux-landing` z etykietą `ready-for-agent` i zależnościami „blocked by”.
- Jeden ticket to jeden branch i jeden PR do `main`.

## Odłożone decyzje

Każda ma swój krok w planie i przed nim wraca do właściciela projektu.

| Decyzja                                 | Kiedy                     | Stan na dziś                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rodzaj animacji Lamp                    | rozstrzygnięte w #7       | Wejście raz po załadowaniu, lewitowanie, losowe zapalanie dyfuzorów i zapalanie na hover. Szczegóły i wyjątek od limitu 500–800 ms w `docs/brief.md`, sekcja 03.                                                                                                                                                                                                                                                                                                                                      |
| Przyciemnienie górnej krawędzi Slajdu 2 | rozstrzygnięte w S4 (#4)  | Pomiar bez przyciemnienia: białe Menu i logo ok. 2.0:1. Proponowane 35% → 0 dawało ok. 3.5:1, za mało. Zaakceptowane: czarny 55% → 0 na 200 px u góry Slajdu 2, jako część Slajdu (przenika się razem z nim). Najsłabszy piksel pod Nagłówkiem: 4.8:1 przy 1920 i 1280, 5.2:1 przy 390. Kolor to czysty czarny, bo `ink` daje ok. 4.4:1.                                                                                                                                                              |
| Zakres SEO i meta                       | rozstrzygnięte w #9       | Wszystko: `lang="pl"`, `title`, `description`, `theme-color`, favicon, a do tego canonical, Open Graph (z obrazem 1200 × 630 ze Slajdu 2) i karta Twittera, `sitemap-index.xml` (`@astrojs/sitemap`) z `robots.txt` oraz JSON-LD: `Organization` z danymi ze Stopki i `WebSite`. Bez deployu, ale z docelową domeną `https://sollux.pl` jako `site` w `astro.config.mjs`. `sameAs` i `SearchAction` pominięte, bo linki social media i wyszukiwarka to atrapy; wracają, gdy dostaną prawdziwe adresy. |
| Docelowe tło Slajdu 1                   | gdy grafik dostarczy plik | Gradient tymczasowy. Wymiana to podmiana jednej warstwy. Po wymianie zmierzyć kontrast Nagłówka i treści Hero na nowym tle (wyjątki w „Dostępność”, #20).                                                                                                                                                                                                                                                                                                                                             |

## Struktura katalogów

```
src/
  components/
    seo/         Seo (canonical, Open Graph, karta Twittera, JSON-LD)
    ui/          Container, Button, IconButton
    header/      Header, MobileMenu
    hero/        Hero, Scene (Slajd 1 ze Sceną), Lamp, ProgressBar, TrustmateBadge
    benefits/    Benefits
    tiles/       Tiles, Tile, ThoroMockup, ConfiguratorMockup, CatalogMockup, SmartMockup
    shader/      ShaderSection
    footer/      Footer, FooterLinks, FooterBottom
  scripts/       kod uruchamiany w przeglądarce, jeden folder na funkcję
    slider/      slider.ts (stan i autoplay, bez DOM), slider.test.ts, swipe.ts
    shader/      renderer.ts, params.ts, shader.vert.glsl, shader.frag.glsl (import przez ?raw)
  utils/         małe helpery bez wiedzy o konkretnych sekcjach, używane przez co najmniej 2 moduły
                 (np. motion.ts: prefers-reduced-motion; viewport.ts: IntersectionObserver + document.hidden)
  styles/        global.css (@theme, @utility, style bazowe)
  layouts/       Layout.astro
  pages/         index.astro, robots.txt.ts (robots.txt z `site`)
  assets/        bez zmian (polskie nazwy plików)
tests/
  preview.ts     build + astro preview, wspólne dla skryptów poniżej
  visual/        porównania z renderami (npm run visual)
  browsers/      przegląd w Chromium, WebKit i Firefox (npm run browsers)
  a11y/          audyt axe (npm run a11y)
  lighthouse/    Lighthouse mobile i desktop (npm run lighthouse)
```

Zasady:

- **Komponenty Astro** renderują HTML i CSS. Ich `<script>` tylko podpina DOM: wyszukuje elementy, dodaje listenery i wywołuje moduły z `src/scripts/`.
- **`src/scripts/`** to logika kliencka pogrupowana według funkcji (Slider, shader). Tam, gdzie się da, bez dostępu do DOM, żeby dało się ją testować w Vitest.
- **`src/utils/`** to tylko helpery ogólne, których używają co najmniej dwa moduły. Helper potrzebny w jednym miejscu zostaje przy nim.
- **Typy** żyją przy kodzie, który je definiuje (`Props` w komponencie, `SliderState` w `slider.ts`). `src/types/` powstaje dopiero wtedy, gdy typ współdzielą moduły, z których żaden nie jest jego naturalnym domem.
- **Struktura powstaje leniwie:** folder pojawia się z pierwszym plikiem.

## Definicja ukończenia (każdy ticket)

- Przechodzą `npm run lint`, `npm run format:check`, `astro check`, `npm run build` i testy.
- Wartości wzięte z `docs/design/README.md` lub ze snapshotu. Brak klas z domyślnej palety Tailwind. Nazwy zgodne z `GLOSSARY.md`.
- Ticket sekcji: sprawdzony układ przy szerokości 360, 768, 1024, 1280, 1536 i 1920.
- Animacje zgodne z regułą `transform` / `opacity` i z zasadami `prefers-reduced-motion`.

## Fazy i kroki

Każdy krok to kandydat na jeden ticket. „Zależy od” wskazuje blokery.

### Faza 1: Fundamenty

**F1. Porządki po starterze i README „jak uruchomić”.**

- Usunąć treść startera z `index.astro` i README Astro.
- README: wymagania (Node ≥ 22.23.4, npm), `npm install`, `npm run dev` (oraz `astro dev --background` / `stop` / `status` / `logs`), `build`, `preview`, `lint`, `format`; sekcję testów uzupełnią kolejne tickety.

**F2. CI i Vitest.** Zależy od: F1.

- Dodać `@astrojs/check`, `typescript`, Vitest; skrypty `check` i `test`.
- Workflow GitHub Actions na PR i push do `main`: lint, format:check, check, build, test (test przechodzi bez plików testowych).

**F3. Tokeny kolorów, easing i style bazowe.** Zależy od: F1.

- `@theme` w `global.css`: reset palety i tokeny kolorów z tabeli wyżej.
- Style bazowe: kolor tekstu `body`, tło białe, focus ring.
- Kryterium: `bg-neutral-*` i inne domyślne kolory nie generują CSS.

**F4. Font i tokeny typografii.** Zależy od: F3.

- Red Hat Display przez Astro Fonts API (500, 700, `latin` + `latin-ext`, preload).
- Reset `--font-*`, `--font-sans`, tokeny `--text-*` z tabeli (z `clamp()` dla stylów display).
- Kryterium: polskie znaki renderują się Red Hat Display; brak żądań do Google Fonts w runtime.

**F5. Layout i Kontener.** Zależy od: F4.

- `Layout.astro`: `lang="pl"`, meta podstawowe, skip link, `<main id>`.
- `Container` (max 1600, padding poziomy 16).

**F6. Przyciski.** Zależy od: F5.

- `Button`: wariant żółty i czarny, wymiary z designu, jako link lub przycisk; przygotowana warstwa pod hover (bez animacji).
- `IconButton`: 48 × 48, ikona 24, warianty tła (przezroczyste, `ink/20`, białe koło).
- Ikony SVG importowane jako komponenty, kolorowane przez `color`.

**F7. Narzędzie porównań wizualnych.** Zależy od: F5.

- Playwright + pixelmatch.
- Skrypt `npm run visual`: zrzut sekcji przy 1920 × 1080 (z emulacją `prefers-reduced-motion: reduce`), diff z odpowiednim `docs/design/render/sekcja_0*.png`, zapis diffów i procentu różnicy do katalogu ignorowanego przez git.
- Opis w README.

### Faza 2: Sekcje statyczne z RWD

**S1. Nagłówek: desktop.** Zależy od: F6.

- Układ od 1280 (pełny od 1536, skrócony 1280–1535) według `docs/design/README.md` („02 Nawigacja”).
- Absolutnie nad Hero, biały tekst.
- `nav` z Menu, wyszukiwarka `role="search"`, „Stwórz swoją lampę”, konto, koszyk.

**S2. Nagłówek: pasek mobilny.** Zależy od: S1.

- Poniżej 1280: hamburger, logo, konto, koszyk.
- Panel menu wchodzi w I2; tu hamburger jeszcze nic nie robi.

**S3. Hero: treść i elementy stałe.** Zależy od: F6.

- Wysokości Hero według RWD.
- Nadtytuł, tytuł, CTA, strzałki, Pasek postępu (statyczny, pierwszy segment aktywny), Badge Trustmate.
- Padding treści przy strzałkach; układ poniżej `lg` i `md`.

**S4. Hero: Slajdy, Scena i Lampy.** Zależy od: S3.

- Slajd 1: gradient i Scena 16:9 dopasowana jak `cover`, trzy Lampy jako osobne elementy (komponent `Lamp`: wrapper pozycjonujący w procentach Sceny + wewnętrzny element na przyszły `transform`).
- Slajd 2: `hero_baner2.png` przez `astro:assets` (`Picture`, AVIF/WebP, `widths`).
- Kolejność warstw z designu. Slajdy nałożone na siebie, widoczny Slajd 1.
- Przycięcie Sceny poniżej `lg`.
- Zmierzyć kontrast Nagłówka na Slajdzie 2 i przedstawić decyzję o przyciemnieniu (patrz „Odłożone decyzje”).

**S5. Wartości.** Zależy od: F6.

- Sekcja z tłem białym i paddingiem 86 / 16, pięć Wartości z ikonami.
- Układy 5 / 3 / 1 kolumna według RWD.

**S6. Kafelki: siatka, Tile i Mockup THORO.** Zależy od: S5.

- Siatka według RWD, `Tile` (tło, radius 24, `overflow: hidden`, blok tekstu z nadtytułem, tytułem i czarnym przyciskiem, kolory tekstu per Kafelek).
- Warstwa Mockupu jako jeden element.
- Kafelek THORO ze zdjęciem `cover`.

**S7. Mockup Konfigurator.** Zależy od: S6.

- Pierścień, 7 kropek, obrócony prostokąt wygaszający, MacBook, drugi prostokąt wygaszający; pozycje w procentach Kafelka.
- Porównanie z `docs/design/reference/kafelek_konfigurator_mockup_1x.png`.

**S8. Mockup Katalog.** Zależy od: S6.

- Ramka przycinająca, iPad i Gradient wygaszający.

**S9. Mockup SOLLUX SMART.** Zależy od: S6.

- Dwa telefony (pierwszy obrócony o 180°), obudowy, czarne kształty ekranów, ekrany z `mask-image`, Gradienty wygaszające.

**S10. Sekcja shader: wersja statyczna.** Zależy od: F6.

- Tytuł, przycisk standardowy żółty „Kup teraz” i podpis w HTML, wyśrodkowane.
- Tło: gradient CSS według opisu w `docs/design/README.md` (zostaje jako fallback shadera).
- Wysokości według RWD.

**S11. Stopka: górna część.** Zależy od: F6.

- Logo, social media, pięć kolumn linków (z poprawioną „Współpraca”).
- Poniżej `md` akordeon `<details>`; siatka `md`–`xl`.

**S12. Stopka: dolna część i pasek dolny.** Zależy od: S11.

- Płatności i dostawy, nagrody (w szarości), flagi, pasek z VAT, linią, logotypami IdoMods / IdoSell i danymi firmy.
- Układ w stosie poniżej `lg`.

### Faza 3: Interakcje i animacje z briefu

**I1. Hover Nagłówka.** Zależy od: S1.

- Biała warstwa z `opacity` i `transition: color` na tekście, ikonach i logo, 250 ms ease-in-out, synchronicznie.
- Hover tylko przy `(hover: hover)`; widoczny focus (`:has(:focus-visible)`) zawsze.

**I2. Menu mobilne.** Zależy od: S2.

- `<dialog>` przez `showModal()`, `aria-expanded` na hamburgerze, zamykanie przyciskiem, Esc i kliknięciem linku.
- Biały pasek przy otwartym panelu; brak przewijania tła.

**I3. Hover Kafelków.** Zależy od: S7, S8, S9.

- Mockup `scale(1.1)` 500 ms ease-out; warstwa `ink-hover` w czarnym przycisku 200 ms ease-in-out.
- Hover tylko przy `(hover: hover)`; reduced motion bez skalowania.
- Sprawdzenie wydajności (osobna warstwa kompozytora, brak paintu w klatkach, rozmiary obrazów).

**I4. Logika Slidera.** Zależy od: F2.

- `src/scripts/slider/slider.ts` bez DOM: stan, `next` / `prev` / `goTo` z pętlą, autoplay 3 s z pauzą i wznowieniem, tryb bez autoplayu.
- Testy Vitest na fake timerach.

**I5. Slider w Hero.** Zależy od: S4, I4.

- Crossfade 600 ms ease-in-out i skalowanie wchodzącego Slajdu 1.05 → 1 w 800 ms ease-out.
- Segment Paska postępu wypełnia się liniowo przez 3 s (`scaleX`) i resetuje po zmianie.
- Strzałki i klikalne segmenty; pauza przy wciśniętym przycisku myszy na Hero i na ukrytej karcie (pierwotnie hover lub focus, zmienione po #9).
- ARIA; reduced motion według zasad.

**I6. Swipe.** Zależy od: I5.

- `src/scripts/slider/swipe.ts`: poziomy gest przez pointer events z progiem odległości, podpięty do Slidera.
- Powiększone pole kliknięcia segmentów poniżej `md`.

**I7. Shader WebGL.** Zależy od: S10.

- `src/scripts/shader/`: renderer (WebGL 2 → WebGL 1 → zostaje fallback CSS), fragment shader z ruchem falującym opartym na szumie (bez widocznego początku i końca pętli, odczucie cyklu ok. 20–30 s), kolory z opisu tła, parametry w `params.ts`.
- Inicjalizacja przy zbliżeniu do viewportu, pauza poza ekranem i na ukrytej karcie, limit DPR, reduced motion jako statyczna klatka.
- Tekst i przycisk nad canvasem.
- PR zawiera nagranie lub zrzuty; wygląd akceptuje właściciel projektu przed merge.

### Faza 4: Lampy

**L1. Decyzja: rodzaj animacji Lamp.** Zależy od: I5.

- Krótka sesja decyzyjna na opcjach z „Odłożonych decyzji”; wynik dopisany do `docs/brief.md` w sekcji 03 (z ewentualnym wyjątkiem od limitu czasu).

**L2. Animacja Lamp.** Zależy od: L1.

- Implementacja według decyzji, tylko `transform` i `opacity`, na wewnętrznym elemencie `Lamp`.
- Spójna ze Sliderem (np. ponowne odtworzenie przy powrocie na Slajd 1, jeśli tak zdecydowano); reduced motion: statyczne.

### Faza 5: Domknięcie

**D1. SEO i meta.** Zależy od: F5.

- Sesja decyzyjna na zakresie z „Odłożonych decyzji”, potem wdrożenie: `title`, `description`, `theme-color`, favicon z litery „S” (zastępuje favicon Astro) i to, co zdecydowano dodatkowo.

**D2. Audyt dostępności.** Zależy od: wszystkich kroków faz 2–4.

- axe przez Playwright, przejście klawiaturą przez całą stronę, kontrasty, czytnik ekranu na Sliderze i menu mobilnym. Poprawki.

**D3. Wydajność.** Zależy od: wszystkich kroków faz 2–4.

- Lighthouse ≥ 95 we wszystkich kategoriach na `astro preview` (mobile i desktop).
- LCP Hero (priorytet ładowania Slajdu 1 i tytułu), rozmiary i formaty obrazów, panel Performance dla hover Nagłówka, hoveru Kafelków, Slidera i shadera. Poprawki.

**D4. Przegląd RWD i przeglądarek.** Zależy od: wszystkich kroków faz 2–4.

- Chrome, Safari i Firefox przy szerokościach z definicji ukończenia, plus 2560.
- Opcjonalnie dopracowanie mobilnych układów Wartości i Stopki skillem `ui-ux-pro-max` (decyzja właściciela).

**D5. Finalne README.** Zależy od: D1–D4.

- Opis projektu, struktura katalogów, skrypty, testy i porównania wizualne.
- Świadome odstępstwa od designu: tło Slajdu 1 bez skały, poprawione literówki, tekst Sekcji shader w HTML zamiast obrazu, ewentualne przyciemnienie Slajdu 2, brak przycisku pauzy Slidera. Z #9 (powody w „Animacje i wydajność” i „RWD”): hover żółtego przycisku i podkreślenie linków, siatka Kafelków od `xl` zamiast `lg`.

## Ryzyka

- **Lampy w 1x** będą miękkie na ekranach retina. Rozwiązanie: rendery 2x od grafika.
- **Tło Slajdu 1** różni się od renderu (brak skały), więc diff Hero będzie wyższy niż przy innych sekcjach.
- **Tekst Sekcji shader** pochodzi z pomiaru renderu (±1–2 px), a przycisk jest standardowy (51 px zamiast 56 px w renderze).
- **Źródła Mockupów do 4000 px** wymagają starannie ustawionych `widths` i `sizes`, inaczej przeglądarka pobierze za duże pliki.
- **`mask-image` w Kafelku SOLLUX SMART** przy skalowaniu może wymuszać paint; sprawdzamy w I3.
- **Brak przycisku pauzy Slidera** zostawia stronę na granicy WCAG 2.2.2; zaakceptowane świadomie.
- **Astro Fonts API z providerem Google** potrzebuje sieci przy buildzie (także w CI).
