# Sollux landing

Jednostronicowy landing sklepu z lampami SOLLUX, budowany według zamrożonego projektu z Figmy (`docs/design/`) i briefu (`docs/brief.md`). Terminy są po polsku, tak jak w briefie; tam, gdzie termin ma odpowiednik w kodzie, podano go jako „Kod”.

## Układ strony

**Sekcja**:
Poziomy pas strony na całą szerokość. Strona ma ich cztery, od góry: **Hero**, **Wartości** z **Kafelkami**, **Sekcja shader** i **Stopka**.

**Kontener**:
Wyśrodkowany obszar treści wewnątrz **Sekcji**, szeroki najwyżej na 1600 px.
_Avoid_: wrapper, siatka

**Nagłówek**:
Cały górny pasek strony: logo, **Menu**, wyszukiwarka, przycisk „Stwórz swoją lampę” oraz przyciski konta i koszyka. Leży na **Hero**.
Kod: `Header`
_Avoid_: menu (w znaczeniu całego paska), nawigacja

**Menu**:
Lista linków kategorii w **Nagłówku** („Lampy”, „Kolory”, „Pomieszczenia”, „Nowości”, „Bestsellery”, „Promocje”).
_Avoid_: nawigacja, nav

**Stopka**:
Ostatnia **Sekcja**: logo z social mediami, kolumny linków, płatności i dostawy, nagrody, sklepy w innych krajach oraz pasek z danymi firmy.
Kod: `Footer`

## Hero

**Hero**:
Pierwsza **Sekcja**, wysoka na cały ekran. Ma **Slider**, nadtytuł, tytuł, przycisk CTA, **Pasek postępu** i **Badge Trustmate**.
Kod: `Hero`
_Avoid_: baner (w znaczeniu całej sekcji)

**Slider**:
Mechanizm **Hero**, który co 3 s przełącza **Slajdy**. Treść Hero (nadtytuł, tytuł, CTA) jest wspólna dla wszystkich Slajdów.
Kod: `HeroSlider`
_Avoid_: karuzela

**Slajd**:
Jedno tło **Hero**. Slajd 1 to gradient z **Lampami** na **Scenie**, Slajd 2 to zdjęcie wnętrza.
_Avoid_: baner

**Scena**:
Prostokąt 16:9 **Slajdu** 1, w którego współrzędnych procentowych stoją **Lampy**.

**Lampa**:
Pojedynczy produkt na **Scenie**, osobny element strony. Wchodzi po załadowaniu, lewituje, a jej **Dyfuzor** zapala się sam i na hover.
Kod: `Lamp`

**Dyfuzor**:
Świecąca tarcza **Lampy**. Zapala się ciepłą barwą w kształcie wyciętym z PNG Lampy, bez poświaty wokół.
Kod: `diffuser`
_Avoid_: klosz (to cała obudowa), elipsa, poświata

**Pasek postępu**:
Rząd segmentów na dole **Hero**, po jednym na **Slajd**. Segment aktywnego Slajdu wypełnia się przez czas jego wyświetlania.
_Avoid_: paginacja, kropki

**Badge Trustmate**:
Pigułka z oceną sklepu („4.8 Uwielbiany przez klientów”) w prawym dolnym rogu **Hero**.

## Treść pod Hero

**Wartości**:
Rząd pięciu obietnic sklepu (zwroty, gwarancja, dostawa, polskie produkty, oficjalny sklep), każda z ikoną, tytułem i podpisem.
Kod: `Benefits`
_Avoid_: USP, korzyści, zalety

**Kafelek**:
Karta promocyjna w siatce pod **Wartościami** (THORO, Konfigurator, Katalog, SOLLUX SMART), złożona z tła, **Mockupu** i tekstu z przyciskiem.
Kod: `Tile`
_Avoid_: karta, card, box

**Mockup**:
Cała warstwa wizualna **Kafelka** bez tła i tekstu: zdjęcie albo kompozycja urządzeń z **Gradientami wygaszającymi**. Na hover powiększa się jako całość.
_Avoid_: obraz (w opisie hover)

**Gradient wygaszający**:
Przejście od przezroczystości do koloru tła **Kafelka**, którym **Mockup** wtapia się w tło.
_Avoid_: fade, overlay

**Scrim**:
Ciemny gradient (`ink` do przezroczystości) pod białym tekstem, który leży na obrazie: pod treścią **Hero** (wspólny dla **Slajdów**) i w **Kafelku** THORO. Daje tekstowi kontrast WCAG AA. Nie należy do **Mockupu**, więc nie skaluje się na hover.
Kod: `scrim`
_Avoid_: overlay, cień, przyciemnienie (to osobna warstwa u góry Slajdu 2 pod **Nagłówkiem**), **Gradient wygaszający**

**Sekcja shader**:
Ciemna **Sekcja** z tłem animowanym w czasie rzeczywistym i statycznym tekstem z przyciskiem „Kup teraz” nad nim.
Kod: `ShaderSection`
