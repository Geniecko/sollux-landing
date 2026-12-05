# Brief: Sollux landing

Ogólne zasady i instrukcje dla strony. Zasady ogólne obowiązują wszędzie.

Numery sekcji (01–06) odpowiadają numerom komentarzy w projekcie.

## 01 Zasady ogólne

Miejsce: pełny widok istniejącej strony SOLLUX.

### Animacje

- Czas trwania:
  - krótkie interakcje (hover): 200–250 ms,
  - większe ruchy: 500–800 ms.
- Easing:
  - jeden wszędzie: ease-in-out, `cubic-bezier(0.4, 0, 0.2, 1)`,
  - wyjątek: powiększenia używają ease-out.
- Animujemy tylko `transform` i `opacity`.

## Sekcje

### 02 Menu

Miejsce: nawigacja (zrzut stanu istniejącego).

Po najechaniu kursorem na menu tło zmienia się na czyste białe, a elementy na czarne, żeby zachować kontrast.

- Tło nagłówka: przezroczyste → `#FFFFFF`, 250 ms, ease-in-out.
- Kolor tekstu, ikon i logo: biały → czarny, 250 ms, ease-in-out. Timing jest ten sam co dla tła, żeby obie zmiany zachodziły jednocześnie.
- Powrót po zjechaniu kursorem: 250 ms, ease-in-out.

### 03 Lampy w hero

Miejsce: hero, lampy na głównym banerze. Każda lampa musi być dodana jako osobny element. Musi zostać przygotowania pod późniejszą animacje, która będzie realizowana na końcu projektu.

Animacja (decyzja właściciela projektu, ticket #7, po porównaniu wariantów na prototypie):

- Wejście: raz, po załadowaniu strony. Lampy pojawiają się kolejno co 150 ms: `opacity` 0 → 1 i przesunięcie 24 px → 0, 700 ms, ease-in-out. Po powrocie Slidera na Slajd 1 wejście się nie powtarza.
- Lewitowanie: ciągła pętla, przesunięcie 0 → −6 px → 0, cykl 6 s, ease-in-out, każda Lampa przesunięta w fazie o 2 s.
- Zapalanie dyfuzora (świecącej tarczy Lampy), bez poświaty wokół Lampy: dyfuzor przybiera ciepłą barwę (gradient `#fff6e6` → `#ffe7bd` → `#ffd59a`). Kształt to maska wycięta z PNG Lampy (`lampa{1,2,3}_dyfuzor.png`).
  - Samo: każda Lampa losowo i niezależnie. Ciemna 1,5–6 s (pierwszy raz po 0,5–4 s), zapala się 0,8–1,2 s, świeci 1–3,5 s, gaśnie 1,1–1,5 s, ease-in-out.
  - Hover na Lampie (tylko `(hover: hover)`): dyfuzor zapala się w 250 ms ease-in-out i gaśnie tak samo po zjechaniu kursora. Bez powiększenia Lampy.
- Animowane są tylko `transform` i `opacity` wewnętrznego elementu Lampy i warstw światła.
- `prefers-reduced-motion`: bez wejścia, lewitowania i samoczynnego zapalania; zapalanie na hover zostaje (to zmiana światła, nie ruch).
- Wyjątek od limitu 500–800 ms: lewitowanie (pętla 6 s) i samoczynne zapalanie oraz gaszenie (do 1,5 s) są dłuższe, bo to ciągły, spokojny ruch tła, a nie reakcja na działanie użytkownika.
- Odrzucone: paralaksa za kursorem, paralaksa przy scrollu, powiększenie na hover, mruganie, zapalanie z migotaniem, gaszenie z opóźnieniem po hoverze, gaszenie przez bursztyn. Prototyp: gałąź `prototype/7-animacja-lamp`.

### 04 Slider

Miejsce: dolna część hero, paginacja slidera.

Automatyczny slider, który zmienia obraz co 3 s.

- Autoplay co 3 s.
- Crossfade między slajdami: 600 ms, ease-in-out.
- W trakcie przejścia obraz lekko się skaluje: 1.05 → 1.0, 800 ms, ease-out.
- Żółty pasek postępu wypełnia się liniowo przez 3 s i resetuje po zmianie slajdu.

### 05 Kafelki

Miejsce: siatka kafelków, obrazy i przyciski.

Po najechaniu kursorem na pojedynczy kafelek obraz powiększa się o 10%, a czarny przycisk zmienia kolor na szary.

- Obraz: scale 1 → 1.1, 500 ms, ease-out. Kafelek ma `overflow: hidden`.
- Przycisk: tło czarne → szare (`#4A4A4A`), 200 ms, ease-in-out.

### 06 Sekcja shader

Miejsce: sekcja shader, podgląd animacji.

Animacja typu shader w tle sekcji.

- Nieskończona pętla bez widocznego początku i końca.
- Wolne tempo: ok. 20–30 s na cykl, ruch falujący (ease-in-out lub oparty na szumie).
- Realizacja jako shader WebGL renderowany w czasie rzeczywistym, nie GIF ani wideo, żeby uniknąć zacięcia na pętli.
- Tekst i przycisk są statyczne i leżą nad animacją.

## Rozstrzygnięcia

- **Zasada „tylko `transform` i `opacity`” a zmiany koloru (menu 02, kafelki 05).** Rozwiązanie hybrydowe:
  - tła zmieniają się przez warstwę z `opacity`: biała warstwa pod treścią nagłówka, warstwa `#4A4A4A` pod tekstem przycisku;
  - kolor tekstu, ikon i logo w nagłówku zmienia się przez `transition: color` (ikony i logo mają `currentColor`).

  Powód: przejście `color` wymusza repaint tylko małego obszaru, przez 250 ms i tylko na hover, więc kosztu nie widać. Odwzorowanie go przez `opacity` wymagałoby podwójnej nawigacji w DOM. Reguła obowiązuje bez wyjątków dla animacji długich, ciągłych i dużych: slider, lampy, shader, skalowanie Mockupu w kafelkach.
