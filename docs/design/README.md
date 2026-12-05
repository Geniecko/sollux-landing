# Design snapshot: Sollux landing

Zrzut projektu z Figmy, zrobiony 2026-12-04. Design w Figmie jest zamrożony, więc ten folder zastępuje Figma MCP (darmowy plan ma limit wywołań). Wszystko, czego potrzeba do implementacji, jest tutaj albo w `src/assets/`.

- Źródło: plik `I2B8ScpvOJGuoddV3U6gJ0`, ramka `1:505` „Landingp page”, strona „➡️ Landing Page”
  ([link](https://www.figma.com/design/I2B8ScpvOJGuoddV3U6gJ0/IdoMods-rekrutacja-frontend-AI--Copy-?node-id=1-505)).
- Projekt istnieje tylko w wersji desktop: ramka 1920 × 4048 px. Wersji mobilnej ani stanów hover w Figmie nie ma; zachowania opisuje `docs/brief.md`.
- W ramce nie ma lokalnych styli, zmiennych, komponentów, efektów (cieni, blurów) ani interakcji prototypu. Wszystkie wartości są wpisane bezpośrednio.

## Pliki

| Plik                                           | Zawartość                                                                                                              |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `snapshot/*.jsonl`                             | Pełne drzewo warstw z Figmy, podzielone na sekcje. Opis niżej, w „Warstwy”.                                            |
| `render/strona_calosc_1920.jpg`                | Podgląd całej strony (JPEG).                                                                                           |
| `render/sekcja_0*.png`                         | Render 1:1 każdej sekcji (PNG, bezstratnie): hero, wartości + kafelki, sekcja shader, stopka. Do porównań pikselowych. |
| `reference/hero_baner1_oryginal.jpg`           | Oryginalne tło banera 1 z wtopionymi lampami (2752 × 1536). Tylko referencja.                                          |
| `reference/kafelek_konfigurator_mockup_1x.png` | Render mockupu z kafelka Konfigurator (600 × 505, 1x), do porównania.                                                  |

Współrzędne w tym dokumencie są w px względem lewego górnego rogu strony (1920 szerokości), chyba że napisano „względem kafelka/sekcji”.

### Warstwy (`snapshot/`)

Specyfikacja w tym README wystarcza do zbudowania sekcji. Pliki warstw służą do sprawdzenia szczegółu, którego tu brakuje: jeden plik na sekcję, jeden węzeł Figmy na linię, każdy plik do 18 KB.

| Plik                   | Zakres                                                               |
| ---------------------- | -------------------------------------------------------------------- |
| `01-hero.jsonl`        | hero z nawigacją (`1:506`)                                           |
| `02-wartosci.jsonl`    | sekcja `1:593` i rząd 5 wartości                                     |
| `03-kafelki.jsonl`     | siatka kafelków z mockupami (`1:631`)                                |
| `04-shader.jsonl`      | sekcja shader (`1:707`), jeden obraz                                 |
| `05-stopka-gora.jsonl` | stopka: logo, social media, kolumny linków (`1:709`)                 |
| `06-stopka-dol.jsonl`  | stopka: płatności, nagrody, sklepy, pasek dolny (`1:834`, `1:946`)   |
| `00-assety.jsonl`      | plik w `src/assets/` → węzły Figmy, oryginalny kolor, rozmiar, uwagi |

Sięgaj po nie w ten sposób:

- **Jeden węzeł lub tekst:** grep w `docs/design/snapshot/` po ID (`"i":"1:639"`), po nazwie warstwy (`"n":"THORO"`) albo po treści (`"tx":"Sprawdź`). Każde trafienie to kompletny rekord węzła.
- **Cała sekcja:** wczytaj w całości tylko plik tej sekcji, nad którą pracujesz.
- **Dzieci węzła:** grep po `"p":"<ID rodzica>"`.

Klucze rekordu:

- `d` głębokość (1 = sekcja strony), `p` ID rodzica, `i` ID węzła, `n` nazwa warstwy, `t` typ: F frame, G group, T text, R rectangle, E ellipse, V vector.
- `b` = [x, y, szer., wys.] względem strony. Przy obrocie: `rot` w stopniach i `wh` = [szer., wys.] przed obrotem.
- `fill`, `stroke`: `#hex` (z `@0.4` = opacity), gradient z punktami zatrzymania albo `obraz <plik> (cover | crop)`; `grayscale` = filtr szarości; lista, gdy jest kilka. `sw` grubość obrysu (liczba albo [góra, prawo, dół, lewo]), `sa` strokeAlign.
- `tx` treść, `font` = „styl waga rozmiar/line-height kolor” (krój zawsze Red Hat Display), `ta` wyrównanie [L/C/R, T/C/B], `tar` textAutoResize.
- `al` auto-layout: `m` H/V, `p` padding [góra, prawo, dół, lewo], `g` gap, `ja`/`ia` wyrównanie w osi głównej/poprzecznej, `wrap` + `cg` gap między wierszami.
- `sz` sizing [poziomo, pionowo]: F fixed/fill, H hug; `grow` 1 = wypełnia oś rodzica; `abs` 1 = pozycja absolutna w auto-layoucie; `mm` min/max; `cn` constraints.
- `rad` radius, `clip` 1 = overflow hidden, `hid` 1 = warstwa ukryta, `mask` warstwa-maska, `ex` ustawienia eksportu.
- `asset` plik w repo dla tego węzła. `svg` oznacza wektor bez rozpisanych dzieci: tekst mówi, skąd wziąć kształt, a `zawiera` wylicza pliki dzieci.

## Fundamenty

### Siatka

- Kontener treści: `max-width: 1600px`, wyśrodkowany. Sekcje mają poziomy padding 16 px, więc przy 1920 margines boczny wynosi 160 px.
- Sekcje w pionie, bez odstępów: Hero 0–1080, Wartości + kafelki 1080–2504, Sekcja shader 2504–3339, Stopka 3339–4048.

### Font

Red Hat Display, tylko dwie wagi: **Medium 500** i **Bold 700** (w Figmie 41 użyć Medium i 36 Bold). Font jest dostępny w Google Fonts.

### Kolory

| Token (propozycja)   | Wartość                                                               | Gdzie                                                         |
| -------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------- |
| czarny               | `#101011`                                                             | tytuły na jasnym tle, ciemne przyciski, ikony sekcji wartości |
| tekst                | `#1E1E1E`                                                             | opisy, linki w stopce, tekst na żółtym przycisku              |
| biały                | `#FFFFFF`                                                             | tekst na zdjęciach, tła sekcji                                |
| żółty (akcent)       | `#F2BF25`                                                             | główne CTA, aktywny segment paska postępu                     |
| linia                | `#E7E7E7`                                                             | obramowanie wyszukiwarki, linie w stopce, strzałki slidera    |
| linia 50%            | `#E7E7E7` @ 50%                                                       | nieaktywny segment paska postępu                              |
| ciemny 20%           | `#101011` @ 20%                                                       | tło okrągłych strzałek slidera                                |
| ciemny 40%           | `#101011` @ 40%                                                       | tło badge'a Trustmate                                         |
| hover przycisku      | `#4A4A4A`                                                             | z briefu, nie ma w Figmie                                     |
| kafelek Konfigurator | `#72A3F3`                                                             | tło + gradienty wygaszające                                   |
| kafelek Katalog      | `#FDF8EB`                                                             | tło + gradient wygaszający                                    |
| kafelek SOLLUX SMART | `#E8E4DF`                                                             | tło + gradienty wygaszające                                   |
| pierścień kolorów    | `#C7DCFF`                                                             | kafelek Konfigurator                                          |
| próbki kolorów       | `#F5F5DC` `#56663E` `#3F4F8B` `#BEADA3` `#708238` `#837060` `#0E2A94` | kropki w kafelku Konfigurator                                 |

**Gradient wygaszający** (w kafelkach mockupy przechodzą w tło): kolor tła kafelka od alfy 0.01 na górze do 1 na dole, czyli `linear-gradient(to bottom, rgb(… / 0.01), rgb(…))`.

### Typografia

Kolumna T to etykiety stylów, do których odwołują się opisy sekcji poniżej (np. „tekst T5”).

| T   | Krój   | Rozmiar / line-height | Kolor     | Użycie                                                    |
| --- | ------ | --------------------- | --------- | --------------------------------------------------------- |
| 1   | Bold   | 56 / 100%             | biały     | tytuł hero                                                |
| 9   | Bold   | 32 / 110%             | biały     | tytuł kafelka (THORO, Konfigurator)                       |
| 11  | Bold   | 32 / 110%             | `#101011` | tytuł kafelka (Katalog, SOLLUX SMART)                     |
| 3   | Bold   | 21 / 110%             | biały     | nadtytuł kafelka (THORO, Konfigurator), „4.8” w Trustmate |
| 7   | Bold   | 21 / 110%             | `#101011` | tytuły sekcji wartości, nadtytuł (Katalog, SOLLUX SMART)  |
| 0   | Medium | 16 / 120%             | biały     | nadtytuł hero „Bestsellery SOLLUX”                        |
| 2   | Bold   | 16 / 120%             | `#1E1E1E` | tekst żółtego przycisku                                   |
| 10  | Bold   | 16 / 120%             | biały     | tekst czarnego przycisku                                  |
| 5   | Bold   | 14 / 120%             | biały     | linki menu, placeholder wyszukiwarki                      |
| 8   | Medium | 14 / 120%             | `#1E1E1E` | podpisy sekcji wartości                                   |
| 6   | Bold   | 13 / 110%             | biały     | „Stwórz swoją lampę”                                      |
| 4   | Medium | 13 / 110%             | biały     | „Uwielbiany przez klientów”                               |
| 12  | Bold   | 13 / 110%             | `#1E1E1E` | nagłówki kolumn w stopce                                  |
| 13  | Medium | 13 / 110%             | `#1E1E1E` | linki w stopce                                            |
| 14  | Medium | 12 / 110%             | `#1E1E1E` | stopka: informacja o VAT, dane firmy                      |

Letter-spacing i text-transform nigdzie nie są ustawione.

### Przyciski i promienie

- **Przycisk żółty:** tło `#F2BF25`, tekst T2, padding 16 / 24, `border-radius: 100px`, wysokość 51. „Sprawdź bestsellery” ma 198 × 51.
- **Przycisk czarny:** tło `#101011`, tekst T10, padding 16 / 24, radius 100, wysokość 51. Hover według briefu: `#4A4A4A`.
- **Przycisk okrągły:** 48 × 48, radius 100, ikona 24 px w środku.
- **Promienie:** 100 (pigułki i koła), 24 (kafelki), 4 (kafelki logotypów płatności).

## Sekcje

### 02 Nawigacja (`1:533`)

Leży absolutnie na hero, na całą szerokość. Padding 16 ze wszystkich stron, wysokość 84, tło przezroczyste. Kontener (max 1600) to rząd z gap 64, wyrównany do środka w pionie:

1. **Logo + linki** (gap 64):
   - Logo `logo_sollux.svg`, 150 × 48, x = 160.
   - Linki w rzędzie, gap 32, start x = 374: „Lampy” ▾, „Kolory” ▾, „Pomieszczenia” ▾, „Nowości”, „Bestsellery”, „Promocje”. Tekst T5. Chevron `ikona_strzalka_dol.svg` ma 16 × 16, gap 4.
2. **Wyszukiwarka:** wypełnia resztę szerokości (przy 1920: x 1034–1404, czyli 370 × 52).
   - Obramowanie 1 px `#E7E7E7` (inside), radius 100, padding 16 / 24.
   - W środku placeholder „Czego szukasz?” (T5) i `ikona_szukaj.svg` 20 × 20, gap 16.
3. **Ikony** (gap 8, x 1468–1760):
   - Pigułka „Stwórz swoją lampę”: bez tła i obramowania, radius 100, padding 11 / 16, gap 9, `ikona_konfigurator.svg` 20 px + tekst T6.
   - Przycisk konta 48 × 48 (`ikona_konto.svg`) i koszyka 48 × 48 (`ikona_koszyk.svg`).

Hover (z briefu): tło nagłówka zmienia się na białe, a tekst, ikony i logo na czarne. Ikony i logo mają `fill="currentColor"`, więc kolorem steruje CSS `color`.

### 03 + 04 Hero (`1:506`)

Wymiary 1920 × 1080, `overflow: hidden`.

**Treść:** kontener 1600, padding pionowy 64, wyśrodkowany w pionie:

- y 425: nadtytuł „Bestsellery SOLLUX” (T0);
- gap 16;
- y 460: tytuł „Kolor i forma” / „w nowym świetle” w dwóch liniach (T1, wysokość 112);
- gap 32;
- y 604: żółty przycisk „Sprawdź bestsellery” (x 160, 198 × 51).

**Strzałki slidera:**

- Okrągłe przyciski 48 × 48, tło `#101011` @ 20%, ikony `#E7E7E7` (`ikona_strzalka_lewo.svg`, `ikona_strzalka_prawo.svg`).
- Lewa na x 72, prawa na x 1800 (72 px od krawędzi), y 516, czyli wyśrodkowane w pionie.

**Pasek postępu:**

- Dwa segmenty 64 × 2, gap 4. Całość ma 132 × 2, leży na x 894, y 1046 (wyśrodkowana, 32 px od dołu).
- Aktywny segment `#F2BF25`, nieaktywny `#E7E7E7` @ 50%.
- Brief: wypełnia się liniowo przez 3 s.

**Badge Trustmate:**

- Pozycja x 1585, y 1001, wymiar 263 × 47 (72 px od prawej, 32 px od dołu).
- Radius 100, tło `#101011` @ 40%, padding 12 / 24, gap 12.
- Zawartość: „4.8” (T3) i `ikona_gwiazdka.svg` 20 px (gap 2), potem „Uwielbiany przez klientów” (T4).

**Slajdy:**

- Slajd 1: tło gradientowe i trzy osobne lampy.
- Slajd 2: `src/assets/hero_baner2.png` (1920 × 1080, dodany ręcznie, poza Figmą).

**Tło slajdu 1 (decyzja):** w Figmie baner 1 to jedno zdjęcie z wtopionymi lampami i skałą, a samego tła nie da się wyciągnąć. Na razie używamy gradientu spróbkowanego z oryginału. Prawa strona jest jaśniejsza, stąd kąt 174°:

```css
background: linear-gradient(
  174deg,
  #865a3c 0%,
  #a5714d 20%,
  #c5895f 40%,
  #dfa171 60%,
  #f0b380 80%,
  #f9c08f 100%
);
```

Próbki: lewa krawędź od `#865A3C` u góry do `#F9C08F` na dole, prawa od `#AC6F48` do `#FDCB9B`.

**Lampy (brief 03):** każda jest osobnym elementem, przygotowanym pod późniejszą animację. Pozycje zmierzono z renderu ±5 px (obrys widocznej lampy na scenie 1920 × 1080). Pliki PNG to osobne rendery, więc proporcje mogą się nieznacznie różnić od lamp na banerze. Skaluj po szerokości.

| Plik                     | Lampa                      | x    | y   | szer. × wys. | % sceny (left / top / width) |
| ------------------------ | -------------------------- | ---- | --- | ------------ | ---------------------------- |
| `lampa1.png` (372 × 419) | beżowa, środek u góry      | 773  | 115 | 354 × 365    | 40.3% / 10.6% / 18.4%        |
| `lampa3.png` (423 × 393) | terakota, lewa             | 435  | 442 | 397 × 373    | 22.7% / 40.9% / 20.7%        |
| `lampa2.png` (470 × 428) | oliwkowa z uchwytem, prawa | 1084 | 338 | 434 × 409    | 56.5% / 31.3% / 22.6%        |

Kolejność warstw od spodu: tło, lampy, treść (tytuł zachodzi na lampę z terakoty), a na wierzchu nawigacja, strzałki, pasek postępu i badge.

### Sekcja wartości (`1:595`)

Sekcja `1:593` ma tło białe, padding 86 / 16, a w kontenerze 1600 gap 64 między rzędem wartości a siatką kafelków.

Wartości to rząd 5 równych kolumn (po 294.4), gap 32, y 1166. Każda kolumna:

- padding 16;
- ikona 32 × 32 `#101011`;
- gap 24;
- blok tekstu (gap 8): tytuł T7, podpis T8.

| Ikona                        | Tytuł                      | Podpis                |
| ---------------------------- | -------------------------- | --------------------- |
| `ikona_zwroty.svg`           | Zwroty nawet do 100 dni    | szybkie i proste      |
| `ikona_gwarancja.svg`        | 5 lat gwarancji            | na wszystkie produkty |
| `ikona_dostawa.svg`          | Darmowa dostawa            | już za 299 zł         |
| `ikona_polskie_produkty.svg` | Polskie produkty           | sprawdzona jakość     |
| `ikona_oficjalny_sklep.svg`  | Oficjalny sklep producenta | gwarancja satysfakcji |

### 05 Kafelki (`1:631`)

Siatka ma dwa rzędy po 518 wysokości, gap 16 w obu osiach:

- rząd 1 (y 1366): THORO 648 i Konfigurator 936;
- rząd 2 (y 1900): Katalog 936 i SOLLUX SMART 648.

**Wspólne dla wszystkich kafelków:**

- Radius 24, `overflow: hidden`.
- Blok tekstu przyklejony do dołu: padding 48, gap 24 między grupą tytułu a przyciskiem.
- Grupa tytułu (gap 12): nadtytuł 21 px i tytuł 32 px, potem czarny przycisk.
- Brief: na hover obraz `scale(1.1)`, przycisk `#4A4A4A`.

Pozycje mockupów poniżej podano **względem lewego górnego rogu kafelka**. Gradient wygaszający jest opisany w sekcji „Kolory”.

**THORO (`1:633`), 648 × 518:**

- Tło: `kafelek_thoro.png` (1080 × 1080), `object-fit: cover`, wyśrodkowane.
- Tekst biały: nadtytuł „Marka THORO”, tytuł „Poznaj lampy premium”, przycisk „Odwiedź sklep THORO” (218 × 51).

**Konfigurator (`1:640`), 936 × 518, tło `#72A3F3`:**

- Tekst biały: nadtytuł „Konfigurator 3D”, tytuł „Wybierz projekt i dostosuj” / „go do swojego wnętrza” (2 linie; w Figmie tekst kończy się zbędnym `\r`), przycisk „Stwórz swój projekt” (193 × 51).
- Mockup, warstwy od spodu:
  1. Pierścień `kafelek_konfigurator_pierscien.svg` (202.6 × 202.6, `#C7DCFF`, w środku dziura ok. 83 px) na (446.6, 112.2). Środek pierścienia: (547.9, 213.5).
  2. Siedem kropek o średnicy 37.7 px na okręgu o promieniu ok. 71.5 wokół środka pierścienia. Środki kropek: `#F5F5DC` (548, 142), `#56663E` (603.7, 169.1), `#3F4F8B` (617.5, 229.3), `#BEADA3` (578.9, 277.7), `#708238` (517.1, 277.7), `#837060` (478.5, 229.3), `#0E2A94` (492.3, 169.1).
  3. Prostokąt wygaszający 327.9 × 134.1, obrócony o 24.6°, gradient `#72A3F3`. Jego bbox po obrocie: (408.4, 92.6) 354 × 258.3. Przykrywa dolną część pierścienia.
  4. MacBook `kafelek_konfigurator_macbook.png` (3000 × 2250, 4:3) na (336, −20), 700.9 × 524.7. Wystaje poza kafelek i jest przycinany.
  5. Prostokąt wygaszający na (437, 315), 464 × 159, gradient `#72A3F3`.
- Gotowy render do porównania: `docs/design/reference/kafelek_konfigurator_mockup_1x.png`, położony na (336, 0).

**Katalog (`1:670`), 936 × 518, tło `#FDF8EB`:**

- Tekst `#101011`: nadtytuł „Katalog”, tytuł „Odkryj najnowszy katalog”, przycisk „Sprawdź katalog” (171 × 51).
- Mockup:
  - Ramka przycinająca na (424, 54), 488 × 464.
  - W niej iPad `kafelek_katalog_ipad.png` (4000 × 3000, przezroczyste tło) na (316, 6), 727.6 × 545.2.
  - Na wierzchu prostokąt wygaszający na (448, 178), 464 × 340, gradient `#FDF8EB`.

**SOLLUX SMART (`1:680`), 648 × 518, tło `#E8E4DF`:**

- Tekst `#101011`: nadtytuł „SOLLUX SMART”, tytuł „Przymierz lampę w aplikacji”, przycisk „Pobierz aplikacje na telefon” (251 × 51).
- Telefon 1: ramka przycinająca na (79, 72), 230 × 231. Cała grupa jest **odbita w poziomie** (`scaleX(-1)`). Figma zapisuje to odbicie jako obrót o 180° (`rot` w snapshocie), ale render pokazuje lustrzane odbicie: wycięcie aparatu jest u góry, a pionowe odstępy ekranu od obudowy są takie same jak w telefonie 2. Bboxy poniżej to pozycje na stronie, już po odbiciu. Warstwy od spodu:
  1. Obudowa `kafelek_smart_telefon.png` (969 × 1230) na (86, 78), 223 × 283.1.
  2. Czarny kształt ekranu na (97.3, 82.6), 205.9 × 264.4.
  3. Ekran `kafelek_smart_ekran1.png` na (92.3, 81.5), 216.4 × 267.3, przycięty maską `kafelek_smart_maska_ekranu1.svg` (CSS `mask-image`, wymiar i pozycja jak kształt z pkt 2).
  4. Prostokąt wygaszający na (79, 164), 230 × 139, gradient `#E8E4DF`.
- Telefon 2 (bez obrotu): ramka przycinająca na (220, 97), 419 × 421. Warstwy od spodu:
  1. Obudowa na (249, 135), 372.1 × 472.3.
  2. Czarny kształt ekranu na (258.5, 142.7), 343.6 × 441.2.
  3. Ekran `kafelek_smart_ekran2.png` na (249.5, 140.8), 361.1 × 446.1, z maską `kafelek_smart_maska_ekranu2.svg` w pozycji kształtu z pkt 2.
  4. Prostokąt wygaszający na (235, 193), 386 × 325.
- Tekst zachodzi na dolną, wygaszoną część telefonu 2.

### 06 Sekcja shader (`1:707`, y 2504–3339)

W Figmie to jeden obraz (prostokąt „screen”, zdjęcie 2560 × 1305 przycięte 1:1 do 1920 × 835). **Tytuł, przycisk i podpis są wtopione w obraz** i nie mają warstw tekstowych, więc wartości poniżej zmierzono z renderu.

**Tekst (wyśrodkowany w poziomie, pozycje względem sekcji):**

- **Tytuł** „Twoje wnętrze zasługuje na” / „wyjątkowe światło”:
  - Bold ok. 52 px, odstęp linii 58 px (ok. 110%), kolor ok. `#EDEDF0`;
  - glify linii 1: y 295–345, szerokość 641;
  - glify linii 2: y 353–403, szerokość 439.
- **Przycisk** „Kup teraz”:
  - (887, 438), 131 × 56, tło `#F2BF25`, radius 100;
  - tekst `#1E1E1E` Bold ok. 18 px. Jest wyższy o 5 px niż przycisk w hero.
- **Podpis** „Od 119 zł na oficjalnej stronie” / „producenta SOLLUX”:
  - Medium ok. 16 px, odstęp linii 21 px, kolor `#E7E7E7`;
  - glify od y 516 do 553, szerokość linii 216 i 162.

**Tło jako baza dla shadera WebGL:**

- U góry `#101011`.
- Przez środek ciemne `#171615` po lewej i `#453A1A` po prawej.
- Na dole złoto: `#6C581E` (lewa), `#9A7A21` (środek), `#A17F22` (prawa).
- Ukośne, miękkie smugi światła od ciemnego do złotego.
- Referencja: `render/sekcja_03_shader.png`.

### Stopka (`1:708`, y 3339–4048)

**Górna część (`1:709`):** tło białe, padding 96 / 16 / 64 / 16, rząd `space-between` w kontenerze 1600.

- **Logo i social media** (198 szerokości, kolumna, gap 8, wyśrodkowane):
  - `logo_sollux_stopka.svg` (160 × 44, `#101011`);
  - rząd 4 przycisków 48 × 48 z gap 2, w kolejności facebook, instagram, tiktok, youtube (`ikona_*.svg`, 24 px, `#1E1E1E`). W Figmie przyciski mają białe koło jako tło.
- **Kolumny linków** (gap 96 między kolumnami, x 701 / 962 / 1228 / 1488 / 1678):
  - nagłówek T12;
  - gap 24;
  - lista linków T13 z gap 14.

| Kolumna                         | Linki                                                                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Moje zamówienia                 | Status zamówienia, Śledzenie przesyłki, Chcę zareklamować produkt, Informacje o wymianie, Kontakt                                |
| Moje konto                      | Zarejestruj się, Koszyk, Listy zakupowe, Lista zakupionych produktów, Historia transakcji, Moje rabaty                           |
| Regulaminy                      | Sposoby wysyłki, Sposoby płatności, Regulamin sklepu, Polityka prywatności, Polityka bezpieczeństwa, Zmień ustawienia ciasteczek |
| Informacje                      | O nas, FAQ, Kurs światła, Inspiracje, Marka premium, Gwarancja, Konfigurator 3D                                                  |
| Wpsółpraca (literówka w Figmie) | Dla Architekta, Modele 3D, Dystrybucja                                                                                           |

**Dolna część (`1:834`):** padding 0 / 16 / 16 / 16. Kontener 1600 ma górną linię 1 px `#E7E7E7` i trzy równe kolumny (512 × 192, gap 32). Dwie pierwsze mają prawą linię 1 px `#E7E7E7`. Nagłówki T12, gap 24 do treści.

- **„Płatności i dostawy”** (padding 32 / 32 / 32 / 0):
  - rząd z zawijaniem, gap 8 / 8, po 5 w rzędzie;
  - kafelek 57 × 36, radius 4, padding 6 / 7, bez tła i obramowania;
  - logo 43 × 24, `object-fit: cover`, **w odcieniach szarości** (w Figmie saturation −1, czyli `filter: grayscale(1)`);
  - kolejność: VISA, Mastercard, PayU, PayPal, InPost / DPD, Paczka w Ruchu, DHL, GLS, Poczta Polska.
- **„Nagrody”** (padding 32):
  - rząd z zawijaniem, gap 3, logotypy w szarości;
  - rozmiary: Rzetelna Firma 96 × 44, Orły Oświetlenia 96 × 43, Gazele Biznesu 94 × 43 / Solidna Firma 96 × 43, Polska Gwarancja Jakości 96 × 43, Firma Godna Zaufania 51 × 42.
- **„Nasze sklepy”** (padding 32): flagi 32 × 32 z gap 8, w kolejności PL, DE, ES, RO, FR, GB, NL, SE.

**Pasek dolny (`1:946`):** tło białe, padding 32 / 24, kontener 1600, gap 8 między wierszami.

- **Wiersz 1** (gap 32, wyrównany do środka):
  - tekst T14 „W sklepie prezentujemy ceny brutto (z VAT). Stawki VAT dla konsumentów z kraju: Polska.”;
  - linia 1 px `#E7E7E7` wypełniająca resztę szerokości;
  - `logo_idomods.svg` (98 × 36) i `logo_idosell.svg` (66 × 36), gap 8.
- **Wiersz 2** (gap 24, wszystko T14):
  - „NIP: 6070082443”;
  - „+48 668 806 323” (link), gap 16, „(Pn - Pt 7:00 - 15:00)”;
  - „sklep@sollux.pl” (link);
  - „Sollux Lighting Sp. z o.o.”;
  - „Władysława Łokietka 35, 64-840 Budzyń (POLSKA)”.

## Assety w `src/assets/`

Nazwy po polsku, małymi literami, z podkreśleniami, zgodnie z istniejącymi plikami. Prefiksy grupują pliki według roli.

| Prefiks                 | Pliki                                                                                                                                         | Uwagi                                                                                                                                                              |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `hero_`, `lampa`        | `hero_baner2.png`, `lampa1–3.png`                                                                                                             | Dodane ręcznie, nie ma ich w ramce Figmy.                                                                                                                          |
| `lampa…_dyfuzor`        | `lampa1–3_dyfuzor.png`                                                                                                                        | Maski Dyfuzorów (2× PNG Lampy, biel z kanałem alfa) do `mask-image` światła Lamp. Wycięte z `lampa1–3.png` przy tickecie #7: elipsa dopasowana do krawędzi tarczy. |
| `logo_`                 | `logo_sollux`, `logo_sollux_stopka`, `logo_idomods`, `logo_idosell` (SVG)                                                                     | Logo Sollux ma `currentColor`.                                                                                                                                     |
| `ikona_`                | strzałki (lewo, prawo, dół), szukaj, konfigurator, konto, koszyk, gwiazdka, 5 ikon wartości, 4 social media (SVG)                             | Jednokolorowe mają `currentColor`. Gwiazdka ma oryginalny gradient. Ikony z okrągłych przycisków 48 px są przycięte do 24 × 24 i nie mają koła tła (tło robi CSS). |
| `flaga_`                | `pl de es ro fr gb nl se` (SVG 32 × 32)                                                                                                       | Kolory oryginalne.                                                                                                                                                 |
| `kafelek_`              | `thoro`, `konfigurator_macbook`, `konfigurator_pierscien.svg`, `katalog_ipad`, `smart_telefon`, `smart_ekran1/2`, `smart_maska_ekranu1/2.svg` | Oryginalne źródła w pełnej rozdzielczości (do 4000 px). Wyświetlać przez `astro:assets`, który zoptymalizuje je przy buildzie.                                     |
| `platnosc_`, `dostawa_` | 4 płatności i 6 dostawców (PNG 114 × 64)                                                                                                      | W designie w szarości.                                                                                                                                             |
| `nagroda_`              | 6 logotypów (JPG)                                                                                                                             | W designie w szarości.                                                                                                                                             |

Ikony z `currentColor` importuj jako komponent Astro (`import Ikona from '../assets/ikona_szukaj.svg'`) i koloruj przez `color`. Użyte w `<img>` renderują się na czarno. Ścieżki SVG zaokrąglono do 0.1 px; `logo_idomods.svg`, pierścień i maski mają pełną precyzję. Pełna lista „plik → węzeł Figmy → oryginalny kolor” jest w `snapshot/00-assety.jsonl`.

## Pominięte i otwarte kwestie

- **Obraz sekcji shader** (hash `52f377…`): nie został pobrany. Ma wtopiony tekst, a render w `render/sekcja_03_shader.png` jest 1:1 z oryginałem w kadrze.
- **Ukryte warstwy:** drugi fill iPada i ukryte zdjęcie w fladze ES pominięto.
- **Literówki w treści Figmy:** „Wpsółpraca” (powinno być „Współpraca”) i „Pobierz aplikacje na telefon” (prawdopodobnie „aplikację”). Do decyzji, czy poprawiamy.
- **Tło banera 1:** tymczasowo gradient. Docelowe tło bez lamp trzeba by dostać od grafika.
