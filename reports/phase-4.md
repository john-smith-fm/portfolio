# 4. fázis — navigáció és UX

- `677.html`, `.work-menu-toggle`, `.work-menu`: Munkák menü, mobilon is, aria-expanded, Escape-kezelés; intro alatt 40 px felfelé görgetésre visszatérő fejléc.
- `.intro-scroll`, `.back-top`: projektkezdésre mutató nyíl és Vissza a tetejére link; reduced-motion mellett nincs nyílanimáció.
- `.story-page.is-inactive`: a lapozható szövegek nem hidden attribútummal tűnnek el, a szöveg az akadálymentességi fában marad. Focus, beforematch és szövegkijelölés feloldhatja a rejtett nézetet. A natív böngészős kereső kézi ellenőrzése külön javasolt; a kijelölésből történő feltárás automatán tesztelt.
- Score: legfeljebb két görgetési szöveglépésnyi szekció, a teljes leírás görgethető oszlopban. Az iframe fölötti görgő továbbviszi az oldalt, ezért nem került rá fedőréteg.
- Egyképes Uber/Emirates/Koch: nincs képlapozó vezérlő.
- További munkák: 44×44 px gombok; asztali vízszintes gesztus; folyamatos nézetben a következő kártyából is látszik. Az eltérő képarányok miatt a belógás nem minden képnél azonos százalékos. Mobilon a függőleges galéria marad.
- Név, email, telefon és kapcsolatgomb legalább 44 px magas; mobil kategóriák 13 px.
- JavaScript nélkül olvasható projektszövegek és statikus Score-grafikon.
- A normál piros szín változatlan. A sötétebb szöveg alternatívája kizárólag `?contrast=1` paraméterrel aktiválható; logók és felületek nem változnak.
- A /677 és /677/ egyaránt gyökérhez viszonyított erőforrásokat tölt be. Helyi változat: fabik-portfolio-v120.html + fabik-portfolio-v120.css.

Ellenőrzés: Chromium, Firefox, WebKit; mind a hat kért méret, normál/reduced-motion/JS nélkül (54 konfiguráció), nincs túllógás vagy oldali JS-hiba. Külön működési próba: fejléc, menü/Escape, horizontális gesztus, rejtett szöveg feltárása, Score fölötti görgetés, Score-hangindítás, mobilos videó kézi indítása, JS nélküli szöveg és grafikon. A 90°-os médiaforgatás megmaradt.
