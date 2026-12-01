# 1. fázis

- `public/677.html`: 34 782 bájt; font és logó data URI-k nélkül.
- `public/assets/fonts/`: a meglévő Cinke Sans Beta 400/500/600/700, 400/500 preload; `--font` token. Új font nincs a repóban, az 1.1 betűcseréje kimarad.
- `public/assets/logos/`: nyolc SVG; minden kép képarányt rögzítő méretekkel.
- `.misc-picture`, Emirates: WebP 800/1600 srcset, picture fallback, lazy loading.
- Uber: 720p H.264 + VP9 összesen 5 816 103 bájt, poster, preload none. Autoplay csak 1101 px felett, Save Data nélkül. Az 58 másodperc miatt a 2–3 Mbit/s helyett alacsonyabb bitráta szükséges a 8 MB-os összkorláthoz.
- `assets/score/index.html`: a meglévő Score adatállományának és lejátszásának helyi másolata, kompakt belső elrendezéssel; a portfólió 90°-os forgatása változatlan.

Chromium: 1440×900, 1280×720, 1024×768, 768×1024, 375×812, 812×375; mindegyik normál, reduced-motion és JS nélküli módban. Nincs oldalirányú túllógás vagy hiányzó kép. JS módban a Score színészváltása és lejátszás/megállítás működik. Képernyőképek a workspace `checks/phase1` mappájában.

Az eredeti font magyar karakterhiánya egyelőre megmarad. A böngészőteszt nem valódi telefonon végzett ellenőrzés.
