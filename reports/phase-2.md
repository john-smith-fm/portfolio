# 2. fázis — CSS

- Egyetlen `public/styles.css`, közös `--font`, `--blue`, `--red`, `--blush`, `--r` tokenek.
- 471 biztosan felülírt deklaráció és a már eltávolított UI-elemek szabályai kikerültek.
- `@layer foundation` őrzi az alapszabályokat; a végső komponensváltozatok kiváltják a korábbi !important jelöléseket. Csak az animációs JS által felülírt transform/height/opacity/z-index/pointer-events tulajdonságoknál marad prioritásjelölés.
- A globális kerekítés nullázása tokenes; a meglevő kapszulák alakja megmarad.

Referencia: az 1. fázis utáni állapot, 6 képernyőméret × normál/reduced-motion/JS nélkül, minden projekt eleje és közepe normál módban. A mozgó videó és a görgetésiránytól függő fejléc a páros pixeltesztben maszkolva; a rács és a fejléc számított méretei külön ellenőrizve. A végső összehasonlítás két külön, frissen betöltött oldalt használ, nem futás közbeni stíluscserét. Mind a 114 állapot 0,1% alatti eltéréssel megfelelt.

Szerkezeti korlát: a korábbi egymásba fonódó médiafeltételek sorrendjét a pixelhűség érdekében megtartottuk. A teljes, kizárólag három, egyszer szereplő breakpointblokkra bontás még nincs kész. Ez a fázis ezért a kért strukturális végállapothoz képest részleges.
