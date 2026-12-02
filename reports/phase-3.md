# 3. fázis — kompatibilitás

- `styles.css`: vh tartalékok az svh értékek előtt; center tartalék a safe center előtt.
- `677.html`: svh alapú, láthatatlan mérőelem a JS magasságszámításához; változatlan méretnél a projektek újraméretezése elmarad.
- Fejléc: inert nélküli böngészőben tabindex mentés/visszaállítás, elrejtve pointer-events:none.
- Világos color-scheme/theme-color és SVG favicon.
- Uber: csökkentett mozgás esetén sincs automatikus indítás; viewport/Save Data változásra az automatikusan indított film leállítható.
- Score: statikus SVG-adatnézet JavaScript nélkül; a kompakt menü 800 px alatti beágyazásokra is érvényes, a Firefoxban észlelt túllógás javítva.

Chromium, Firefox és WebKit tesztmotorok: mind a hat kért méret, normál/reduced-motion/JS nélkül, összesen 54 konfiguráció. Nincs oldalirányú túllógás, hiányzó kép vagy oldali JS-hiba. A Score menüje mindegyikben elfér, JS mellett a színészváltás és hangindítás működik.

Ez nem valódi iOS Safari, Chrome, Edge vagy Samsung Internet eszközteszt. Ezekhez a publikált tesztoldalon végzett eszközpróba továbbra is szükséges.
