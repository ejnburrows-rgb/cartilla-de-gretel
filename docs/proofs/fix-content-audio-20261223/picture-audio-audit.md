# Complete Picture → Audio Mapping Audit (fix/content-audio)

- **Catalog:** `src/content/picture-vocabulary.json` (199 keys) + `src/content/picture-name-recordings.json` (161 approved recordings)
- **MP3s on disk:** 162 files in `public/audio/voz/vocabulario/` (161 approved + 1 retired unused `nina-sordita.mp3` excluded per `nina-distraida.test.ts`)
- **Occurrences audited:** 328 — **290 RECORDED**, **38 SILENT (missing recording)**, **0 UNMAPPED**, **0 BROKEN FILE**

> Note: `unicornio.webp` and `p008-unicornio.png` both map to `unicornio.mp3` and are confirmed NOT cross-wired to quarantined `yegua.webp`. `leccion-1/arco.webp` (uña), `leccion-1/traje.webp` (uniforme), and `leccion-1/pez.webp` (avión) follow verified historical filenames per `lessons-01-07.json:6`.

| Page | Region | Label | Image asset | Vocab key | Audio file | Choosing component | Status |
|---|---|---|---|---|---|---|---|
| WB p.1 | `p1-grid` | abrigo | `/cartilla/art/optimized/workbook/leccion-1/abrigo.png` | `abrigo` | `/audio/voz/vocabulario/abrigo.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | imán | `/cartilla/art/optimized/workbook/leccion-1/iman.svg` | `imán` | `/audio/voz/vocabulario/imán.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | abanico | `/cartilla/art/optimized/workbook/leccion-1/abanico.svg` | `abanico` | `/audio/voz/vocabulario/abanico.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | oso | `/cartilla/art/optimized/workbook/leccion-1/oso.svg` | `oso` | `/audio/voz/vocabulario/oso.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | isla | `/cartilla/art/optimized/workbook/leccion-1/isla.svg` | `isla` | `/audio/voz/vocabulario/isla.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | avión | `/cartilla/art/optimized/workbook/leccion-1/avion.svg` | `avión` | `/audio/voz/vocabulario/avión.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | imán | `/cartilla/art/optimized/workbook/leccion-1/iman.svg` | `imán` | `/audio/voz/vocabulario/imán.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | aro | `/cartilla/art/optimized/workbook/leccion-1/aro.svg` | `aro` | `/audio/voz/vocabulario/aro.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | escalera | `/cartilla/art/optimized/workbook/leccion-1/escalera.svg` | `escalera` | `/audio/voz/vocabulario/escalera.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | uno | `/cartilla/art/optimized/workbook/leccion-1/uno.svg` | `uno` | `/audio/voz/vocabulario/uno.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | escuela | `/cartilla/art/optimized/workbook/leccion-1/escuela.png` | `escuela` | `/audio/voz/vocabulario/escuela.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | oreja | `/cartilla/art/optimized/workbook/leccion-1/oreja.svg` | `oreja` | `/audio/voz/vocabulario/oreja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | uniforme | `/cartilla/art/optimized/workbook/leccion-1/uniforme.svg` | `uniforme` | `/audio/voz/vocabulario/uniforme.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | uña | `/cartilla/art/optimized/workbook/leccion-1/una.svg` | `uña` | `/audio/voz/vocabulario/uña.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | oveja | `/cartilla/art/optimized/workbook/leccion-1/oveja.svg` | `oveja` | `/audio/voz/vocabulario/oveja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | elefante | `/cartilla/art/optimized/workbook/leccion-1/elefante.svg` | `elefante` | `/audio/voz/vocabulario/elefante.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | ojos | `/cartilla/art/optimized/workbook/leccion-1/ojos.png` | `ojos` | `/audio/voz/vocabulario/ojos.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | maíz | `/cartilla/art/optimized/workbook/leccion-1/maiz.png` | `maíz` | `/audio/voz/vocabulario/maíz.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | abeja | `/cartilla/art/optimized/workbook/leccion-1/abeja.png` | `abeja` | `/audio/voz/vocabulario/abeja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.1 | `p1-grid` | olla | `/cartilla/art/optimized/workbook/leccion-1/olla.svg` | `olla` | `/audio/voz/vocabulario/olla.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | anillo | `/cartilla/art/faithful/vocal-a/anillo.webp` | `anillo` | `/audio/voz/vocabulario/anillo.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | manzana | `/cartilla/art/faithful/leccion-1/manzana.webp` | `manzana` | `/audio/voz/vocabulario/manzana.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | libro | `/cartilla/art/faithful/leccion-1/libro.webp` | `libro` | `/audio/voz/vocabulario/libro.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | casa | `/cartilla/art/faithful/leccion-19-c/casa.webp` | `casa` | `/audio/voz/vocabulario/casa.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | árbol | `/cartilla/art/faithful/vocal-a/arbol.webp` | `árbol` | `/audio/voz/vocabulario/árbol.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | estrella | `/cartilla/art/faithful/vocal-e/estrella.webp` | `estrella` | `/audio/voz/vocabulario/estrella.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | taza | `/cartilla/art/faithful/leccion-1/taza.webp` | `taza` | `/audio/voz/vocabulario/taza.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | indio | `/cartilla/art/faithful/vocal-i/indio.webp` | `indio` | `/audio/voz/vocabulario/indio.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | pera | `/cartilla/art/faithful/leccion-1/pera.webp` | `pera` | `/audio/voz/vocabulario/pera.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | pájaro | `/cartilla/art/faithful/leccion-1/pajaro.webp` | `pájaro` | `/audio/voz/vocabulario/pájaro.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | oso | `/cartilla/art/faithful/vocal-o/oso.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | carro | `/cartilla/art/faithful/leccion-1/carro.webp` | `carro` | `/audio/voz/vocabulario/carro.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | uniforme | `/cartilla/art/faithful/vocal-u/uniforme.webp` | `uniforme` | `/audio/voz/vocabulario/uniforme.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | globo | `/cartilla/art/faithful/leccion-1/globo.webp` | `globo` | `/audio/voz/vocabulario/globo.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.2 | `p2-rows` | dulce | `/cartilla/art/faithful/leccion-1/dulce.webp` | `dulce` | `/audio/voz/vocabulario/dulce.mp3` | InteractiveVowelPickOne + installPictureAudio | RECORDED |
| WB p.3 | `p3-pairs` | ocho | `/cartilla/art/faithful/vocal-o/ocho.webp` | `ocho` | `/audio/voz/vocabulario/ocho.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.3 | `p3-pairs` | araña | `/cartilla/art/faithful/vocal-a/arana.webp` | `araña` | `/audio/voz/vocabulario/araña.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.3 | `p3-pairs` | iglesia | `/cartilla/art/faithful/vocal-i/iglesia.webp` | `iglesia` | `/audio/voz/vocabulario/iglesia.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.3 | `p3-pairs` | escoba | `/cartilla/art/faithful/vocal-e/escoba.webp` | `escoba` | `/audio/voz/vocabulario/escoba.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.3 | `p3-pairs` | uno | `/cartilla/art/faithful/vocal-u/uno.webp` | `uno` | `/audio/voz/vocabulario/uno.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | ola | `/cartilla/art/faithful/vocal-o/ola.webp` | `ola` | `/audio/voz/vocabulario/ola.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | iglú | `/cartilla/art/faithful/vocal-i/iglu.webp` | `iglú` | `/audio/voz/vocabulario/iglú.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | oso | `/cartilla/art/faithful/vocal-o/oso.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | maíz | `/cartilla/art/faithful/leccion-1/maiz.webp` | `maíz` | `/audio/voz/vocabulario/maíz.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | uña | `/cartilla/art/faithful/leccion-1/arco.webp` | `uña` | `/audio/voz/vocabulario/uña.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | oveja | `/cartilla/art/faithful/vocal-o/oveja.webp` | `oveja` | `/audio/voz/vocabulario/oveja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | alas | `/cartilla/art/faithful/vocal-a/alas.webp` | `alas` | `/audio/voz/vocabulario/alas.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | oreja | `/cartilla/art/faithful/vocal-o/oreja.webp` | `oreja` | `/audio/voz/vocabulario/oreja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | olla | `/cartilla/art/faithful/vocal-o/olla.webp` | `olla` | `/audio/voz/vocabulario/olla.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | uvas | `/cartilla/art/faithful/vocal-u/uvas.webp` | `uvas` | `/audio/voz/vocabulario/uvas.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | ocho | `/cartilla/art/faithful/vocal-o/ocho.webp` | `ocho` | `/audio/voz/vocabulario/ocho.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | uno | `/cartilla/art/faithful/vocal-u/uno.webp` | `uno` | `/audio/voz/vocabulario/uno.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | araña | `/cartilla/art/faithful/vocal-a/arana.webp` | `araña` | `/audio/voz/vocabulario/araña.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | oso | `/cartilla/art/faithful/vocal-o/oso.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | uniforme | `/cartilla/art/faithful/leccion-1/traje.webp` | `uniforme` | `/audio/voz/vocabulario/uniforme.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.4 | `p4-grid` | ojos | `/cartilla/art/faithful/leccion-1/ojos.webp` | `ojos` | `/audio/voz/vocabulario/ojos.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.5 | `p5-match` | iglú | `/cartilla/art/faithful/vocal-i/iglu.webp` | `iglú` | `/audio/voz/vocabulario/iglú.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.5 | `p5-match` | oveja | `/cartilla/art/faithful/vocal-o/oveja.webp` | `oveja` | `/audio/voz/vocabulario/oveja.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.5 | `p5-match` | ojos | `/cartilla/art/faithful/leccion-1/ojos.webp` | `ojos` | `/audio/voz/vocabulario/ojos.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.5 | `p5-match` | oreja | `/cartilla/art/faithful/vocal-o/oreja.webp` | `oreja` | `/audio/voz/vocabulario/oreja.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.5 | `p5-match` | olla | `/cartilla/art/faithful/vocal-o/olla.webp` | `olla` | `/audio/voz/vocabulario/olla.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.5 | `p5-match` | ola | `/cartilla/art/faithful/vocal-o/ola.webp` | `ola` | `/audio/voz/vocabulario/ola.mp3` | DirectPencilConnector + installPictureAudio | RECORDED (example) |
| WB p.5 | `p5-match` | oso | `/cartilla/art/faithful/vocal-o/oso.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.5 | `p5-match` | alas | `/cartilla/art/faithful/vocal-a/alas.webp` | `alas` | `/audio/voz/vocabulario/alas.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | abanico | `/cartilla/art/faithful/vocal-a/abanico.webp` | `abanico` | `/audio/voz/vocabulario/abanico.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | oruga | `/cartilla/art/faithful/vocal-o/oruga.webp` | `oruga` | `/audio/voz/vocabulario/oruga.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | aro | `/cartilla/art/faithful/vocal-a/aro.webp` | `aro` | `/audio/voz/vocabulario/aro.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | imán | `/cartilla/art/faithful/vocal-i/iman.webp` | `imán` | `/audio/voz/vocabulario/imán.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | oveja | `/cartilla/art/faithful/vocal-o/oveja.webp` | `oveja` | `/audio/voz/vocabulario/oveja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | abeja | `/cartilla/art/approved/lesson-3/abeja.jpg` | `abeja` | `/audio/voz/vocabulario/abeja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | árbol | `/cartilla/art/faithful/vocal-a/arbol.webp` | `árbol` | `/audio/voz/vocabulario/árbol.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | elefante | `/cartilla/art/faithful/vocal-e/elefante.webp` | `elefante` | `/audio/voz/vocabulario/elefante.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | uno | `/cartilla/art/faithful/vocal-u/uno.webp` | `uno` | `/audio/voz/vocabulario/uno.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | alas | `/cartilla/art/faithful/vocal-a/alas.webp` | `alas` | `/audio/voz/vocabulario/alas.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | estrella | `/cartilla/art/faithful/vocal-e/estrella.webp` | `estrella` | `/audio/voz/vocabulario/estrella.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | ardilla | `/cartilla/art/faithful/vocal-a/ardilla.webp` | `ardilla` | `/audio/voz/vocabulario/ardilla.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | ojo | `/cartilla/art/approved/lesson-3/ojo.png` | `ojo` | `—` | InteractivePictureGrid + installPictureAudio | SILENT (missing recording) |
| WB p.7 | `p7-grid` | avión | `/cartilla/art/faithful/vocal-a/avion.webp` | `avión` | `/audio/voz/vocabulario/avión.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | aguja | `/cartilla/art/faithful/vocal-a/aguja.webp` | `aguja` | `/audio/voz/vocabulario/aguja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.7 | `p7-grid` | oso | `/cartilla/art/faithful/vocal-o/oso.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.8 | `p8-match` | oso | `/cartilla/art/faithful/vocal-o/oso.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.8 | `p8-match` | iglú | `/cartilla/art/faithful/vocal-i/iglu.webp` | `iglú` | `/audio/voz/vocabulario/iglú.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.8 | `p8-match` | alas | `/cartilla/art/faithful/vocal-a/alas.webp` | `alas` | `/audio/voz/vocabulario/alas.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.8 | `p8-match` | abeja | `/cartilla/art/faithful/vocal-a/abeja.webp` | `abeja` | `/audio/voz/vocabulario/abeja.mp3` | DirectPencilConnector + installPictureAudio | RECORDED (example) |
| WB p.8 | `p8-match` | aguja | `/cartilla/art/faithful/vocal-a/aguja.webp` | `aguja` | `/audio/voz/vocabulario/aguja.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.8 | `p8-match` | maíz | `/cartilla/art/faithful/leccion-1/maiz.webp` | `maíz` | `/audio/voz/vocabulario/maíz.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.8 | `p8-match` | avión | `/cartilla/art/faithful/leccion-1/pez.webp` | `avión` | `/audio/voz/vocabulario/avión.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.8 | `p8-match` | aro | `/cartilla/art/faithful/vocal-a/aro.webp` | `aro` | `/audio/voz/vocabulario/aro.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | elefante | `/cartilla/art/faithful/vocal-e/elefante.webp` | `elefante` | `/audio/voz/vocabulario/elefante.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | iglú | `/cartilla/art/faithful/vocal-i/iglu.webp` | `iglú` | `/audio/voz/vocabulario/iglú.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | maíz | `/cartilla/art/faithful/leccion-1/maiz.webp` | `maíz` | `/audio/voz/vocabulario/maíz.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | indio | `/cartilla/art/faithful/vocal-i/indio.webp` | `indio` | `/audio/voz/vocabulario/indio.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | escalera | `/cartilla/art/faithful/vocal-e/escalera.webp` | `escalera` | `/audio/voz/vocabulario/escalera.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | erizo | `/cartilla/art/faithful/vocal-e/erizo.webp` | `erizo` | `/audio/voz/vocabulario/erizo.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | abeja | `/cartilla/art/faithful/vocal-a/abeja.webp` | `abeja` | `/audio/voz/vocabulario/abeja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | aguja | `/cartilla/art/faithful/vocal-a/aguja.webp` | `aguja` | `/audio/voz/vocabulario/aguja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | escoba | `/cartilla/art/faithful/vocal-e/escoba.webp` | `escoba` | `/audio/voz/vocabulario/escoba.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | unicornio | `/cartilla/art/faithful/vocal-u/unicornio.webp` | `unicornio` | `/audio/voz/vocabulario/unicornio.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | estrella | `/cartilla/art/faithful/vocal-e/estrella.webp` | `estrella` | `/audio/voz/vocabulario/estrella.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | águila | `/cartilla/art/faithful/leccion-1/aguila.webp` | `águila` | `/audio/voz/vocabulario/águila.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | escuela | `/cartilla/art/faithful/vocal-e/escuela.webp` | `escuela` | `/audio/voz/vocabulario/escuela.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | uniforme | `/cartilla/art/faithful/leccion-1/traje.webp` | `uniforme` | `/audio/voz/vocabulario/uniforme.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | espejo | `/cartilla/art/faithful/vocal-e/espejo.webp` | `espejo` | `/audio/voz/vocabulario/espejo.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.10 | `p10-grid` | uno | `/cartilla/art/faithful/vocal-u/uno.webp` | `uno` | `/audio/voz/vocabulario/uno.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.11 | `p11-match` | oso | `/cartilla/art/faithful/vocal-o/oso.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.11 | `p11-match` | elefante | `/cartilla/art/faithful/vocal-e/elefante.webp` | `elefante` | `/audio/voz/vocabulario/elefante.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.11 | `p11-match` | abeja | `/cartilla/art/faithful/vocal-a/abeja.webp` | `abeja` | `/audio/voz/vocabulario/abeja.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.11 | `p11-match` | erizo | `/cartilla/art/faithful/vocal-e/erizo.webp` | `erizo` | `/audio/voz/vocabulario/erizo.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.11 | `p11-match` | maíz | `/cartilla/art/faithful/leccion-1/maiz.webp` | `maíz` | `/audio/voz/vocabulario/maíz.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.11 | `p11-match` | escalera | `/cartilla/art/faithful/vocal-e/escalera.webp` | `escalera` | `/audio/voz/vocabulario/escalera.mp3` | DirectPencilConnector + installPictureAudio | RECORDED (example) |
| WB p.11 | `p11-match` | estrella | `/cartilla/art/faithful/vocal-e/estrella.webp` | `estrella` | `/audio/voz/vocabulario/estrella.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.11 | `p11-match` | abrigo | `/cartilla/art/faithful/leccion-1/abrigo.webp` | `abrigo` | `/audio/voz/vocabulario/abrigo.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | iglú | `/cartilla/art/faithful/vocal-i/iglu.webp` | `iglú` | `/audio/voz/vocabulario/iglú.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | avión | `/cartilla/art/faithful/leccion-1/pez.webp` | `avión` | `/audio/voz/vocabulario/avión.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | iguana | `/cartilla/art/faithful/vocal-i/iguana.webp` | `iguana` | `/audio/voz/vocabulario/iguana.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | abanico | `/cartilla/art/faithful/vocal-a/abanico.webp` | `abanico` | `/audio/voz/vocabulario/abanico.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | oso | `/cartilla/art/faithful/vocal-o/oso.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | indio | `/cartilla/art/faithful/vocal-i/indio.webp` | `indio` | `/audio/voz/vocabulario/indio.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | alas | `/cartilla/art/faithful/vocal-a/alas.webp` | `alas` | `/audio/voz/vocabulario/alas.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | invierno | `/cartilla/art/faithful/vocal-i/invierno.webp` | `invierno` | `/audio/voz/vocabulario/invierno.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | ola | `/cartilla/art/faithful/vocal-o/ola.webp` | `ola` | `/audio/voz/vocabulario/ola.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | imán | `/cartilla/art/faithful/vocal-i/iman.webp` | `imán` | `/audio/voz/vocabulario/imán.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | uno | `/cartilla/art/faithful/vocal-u/uno.webp` | `uno` | `/audio/voz/vocabulario/uno.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | isla | `/cartilla/art/faithful/vocal-i/isla.webp` | `isla` | `/audio/voz/vocabulario/isla.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | uña | `/cartilla/art/faithful/leccion-1/arco.webp` | `uña` | `/audio/voz/vocabulario/uña.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | igual | `/cartilla/art/faithful/vocal-i/igual.webp` | `igual` | `/audio/voz/vocabulario/igual.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | insecto | `/cartilla/art/faithful/vocal-i/insecto.webp` | `insecto` | `/audio/voz/vocabulario/insecto.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.13 | `p13-grid` | olla | `/cartilla/art/faithful/vocal-o/olla.webp` | `olla` | `/audio/voz/vocabulario/olla.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.14 | `p14-match` | imán | `/cartilla/art/faithful/vocal-i/iman.webp` | `imán` | `/audio/voz/vocabulario/imán.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.14 | `p14-match` | oso | `/cartilla/art/faithful/vocal-o/oso.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.14 | `p14-match` | iglú | `/cartilla/art/faithful/vocal-i/iglu.webp` | `iglú` | `/audio/voz/vocabulario/iglú.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.14 | `p14-match` | igual | `/cartilla/art/faithful/vocal-i/igual.webp` | `igual` | `/audio/voz/vocabulario/igual.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.14 | `p14-match` | indio | `/cartilla/art/faithful/vocal-i/indio.webp` | `indio` | `/audio/voz/vocabulario/indio.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.14 | `p14-match` | uña | `/cartilla/art/faithful/leccion-1/arco.webp` | `uña` | `/audio/voz/vocabulario/uña.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.14 | `p14-match` | iguana | `/cartilla/art/faithful/vocal-i/iguana.webp` | `iguana` | `/audio/voz/vocabulario/iguana.mp3` | DirectPencilConnector + installPictureAudio | RECORDED (example) |
| WB p.14 | `p14-match` | abeja | `/cartilla/art/faithful/vocal-a/abeja.webp` | `abeja` | `/audio/voz/vocabulario/abeja.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | unicornio | `/cartilla/art/faithful/vocal-u/unicornio.webp` | `unicornio` | `/audio/voz/vocabulario/unicornio.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | oveja | `/cartilla/art/faithful/vocal-o/oveja.webp` | `oveja` | `/audio/voz/vocabulario/oveja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | avión | `/cartilla/art/faithful/leccion-1/pez.webp` | `avión` | `/audio/voz/vocabulario/avión.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | uña | `/cartilla/art/faithful/leccion-1/arco.webp` | `uña` | `/audio/voz/vocabulario/uña.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | uvas | `/cartilla/art/faithful/vocal-u/uvas.webp` | `uvas` | `/audio/voz/vocabulario/uvas.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | estrella | `/cartilla/art/faithful/vocal-e/estrella.webp` | `estrella` | `/audio/voz/vocabulario/estrella.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | uniforme | `/cartilla/art/faithful/leccion-1/traje.webp` | `uniforme` | `/audio/voz/vocabulario/uniforme.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | elefante | `/cartilla/art/faithful/vocal-e/elefante.webp` | `elefante` | `/audio/voz/vocabulario/elefante.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | árbol | `/cartilla/art/faithful/vocal-a/arbol.webp` | `árbol` | `/audio/voz/vocabulario/árbol.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | uno | `/cartilla/art/faithful/vocal-u/uno.webp` | `uno` | `/audio/voz/vocabulario/uno.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | oso | `/cartilla/art/faithful/vocal-o/oso.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | águila | `/cartilla/art/faithful/leccion-1/aguila.webp` | `águila` | `/audio/voz/vocabulario/águila.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | abeja | `/cartilla/art/faithful/vocal-a/abeja.webp` | `abeja` | `/audio/voz/vocabulario/abeja.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | uniforme | `/cartilla/art/faithful/leccion-1/traje.webp` | `uniforme` | `/audio/voz/vocabulario/uniforme.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | insecto | `/cartilla/art/faithful/vocal-i/insecto.webp` | `insecto` | `/audio/voz/vocabulario/insecto.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.16 | `p16-grid` | uno | `/cartilla/art/faithful/vocal-u/uno.webp` | `uno` | `/audio/voz/vocabulario/uno.mp3` | InteractivePictureGrid + installPictureAudio | RECORDED |
| WB p.17 | `p17-match` | uniforme | `/cartilla/art/faithful/leccion-1/traje.webp` | `uniforme` | `/audio/voz/vocabulario/uniforme.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.17 | `p17-match` | uno | `/cartilla/art/faithful/vocal-u/uno.webp` | `uno` | `/audio/voz/vocabulario/uno.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.17 | `p17-match` | oso | `/cartilla/art/faithful/vocal-o/oso.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.17 | `p17-match` | uvas | `/cartilla/art/faithful/vocal-u/uvas.webp` | `uvas` | `/audio/voz/vocabulario/uvas.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.17 | `p17-match` | unicornio | `/cartilla/art/faithful/vocal-u/unicornio.webp` | `unicornio` | `/audio/voz/vocabulario/unicornio.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.17 | `p17-match` | uña | `/cartilla/art/faithful/leccion-1/arco.webp` | `uña` | `/audio/voz/vocabulario/uña.mp3` | DirectPencilConnector + installPictureAudio | RECORDED (example) |
| WB p.17 | `p17-match` | estrella | `/cartilla/art/faithful/vocal-e/estrella.webp` | `estrella` | `/audio/voz/vocabulario/estrella.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.17 | `p17-match` | imán | `/cartilla/art/faithful/vocal-i/iman.webp` | `imán` | `/audio/voz/vocabulario/imán.mp3` | DirectPencilConnector + installPictureAudio | RECORDED |
| WB p.4/5/11/14/16/17 | `blink-frame` | oso (blink) | `/cartilla/art/faithful/vocal-o/oso-blink.webp` | `oso` | `/audio/voz/vocabulario/oso.mp3` | LivingIllustration / installPictureAudio | RECORDED (blink frame -> oso.mp3) |
| FC p.3 | `vocab` | avión | `/cartilla/art/optimized/flipchart-native/p003-avion.png` | `avión` | `/audio/voz/vocabulario/avión.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.3 | `vocab` | escoba | `/cartilla/art/optimized/flipchart-native/p003-escoba.png` | `escoba` | `/audio/voz/vocabulario/escoba.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.3 | `vocab` | imán | `/cartilla/art/optimized/flipchart-native/p003-iman.png` | `imán` | `/audio/voz/vocabulario/imán.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.3 | `vocab` | olla | `/cartilla/art/optimized/flipchart-native/p003-olla.png` | `olla` | `/audio/voz/vocabulario/olla.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.3 | `vocab` | uña | `/cartilla/art/optimized/flipchart-native/p003-una.png` | `uña` | `/audio/voz/vocabulario/uña.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.3 | `scene` | hermanitas vocales | `/cartilla/art/optimized/flipchart-native/p003-scene.png` | `hermanitas vocales` | `/audio/voz/vocabulario/hermanitas-vocales.mp3` | FlipChartPage + installPictureAudio | RECORDED (scene) |
| FC p.4 | `vocab` | olla | `/cartilla/art/optimized/flipchart-native/p004-olla.png` | `olla` | `/audio/voz/vocabulario/olla.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.4 | `vocab` | Oto | `/cartilla/art/optimized/flipchart-native/p004-oto.png` | `oto` | `/audio/voz/vocabulario/oto.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.4 | `vocab` | oveja | `/cartilla/art/optimized/flipchart-native/p004-oveja.png` | `oveja` | `/audio/voz/vocabulario/oveja.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.4 | `vocab` | oso | `/cartilla/art/optimized/flipchart-native/p004-oso.png` | `oso` | `/audio/voz/vocabulario/oso.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.4 | `vocab` | oreja | `/cartilla/art/optimized/flipchart-native/p004-oreja.png` | `oreja` | `/audio/voz/vocabulario/oreja.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.4 | `vocab` | ocho | `/cartilla/art/optimized/flipchart-native/p004-ocho.png` | `ocho` | `/audio/voz/vocabulario/ocho.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.4 | `scene` | arre caballito | `/cartilla/art/optimized/flipchart-native/p004-scene.png` | `arre caballito` | `/audio/voz/vocabulario/arre-caballito.mp3` | FlipChartPage + installPictureAudio | RECORDED (scene) |
| FC p.5 | `vocab` | abanico | `/cartilla/art/optimized/flipchart-native/p005-abanico.png` | `abanico` | `/audio/voz/vocabulario/abanico.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.5 | `vocab` | anillo | `/cartilla/art/optimized/flipchart-native/p005-anillo.png` | `anillo` | `/audio/voz/vocabulario/anillo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.5 | `vocab` | araña | `/cartilla/art/optimized/flipchart-native/p005-arana.png` | `araña` | `/audio/voz/vocabulario/araña.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.5 | `vocab` | ala | `/cartilla/art/optimized/flipchart-native/p005-ala.png` | `ala` | `/audio/voz/vocabulario/ala.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.5 | `vocab` | aro | `/cartilla/art/optimized/flipchart-native/p005-aro.png` | `aro` | `/audio/voz/vocabulario/aro.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.5 | `vocab` | Ana | `/cartilla/art/optimized/flipchart-native/p005-ana.png` | `ana` | `/audio/voz/vocabulario/ana.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.5 | `scene` | nina enfermita | `/cartilla/art/optimized/flipchart-native/p005-scene.png` | `nina enfermita` | `/audio/voz/vocabulario/nina-enfermita.mp3` | FlipChartPage + installPictureAudio | RECORDED (scene) |
| FC p.6 | `vocab` | elefante | `/cartilla/art/optimized/flipchart-native/p006-elefante.png` | `elefante` | `/audio/voz/vocabulario/elefante.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.6 | `vocab` | espejo | `/cartilla/art/optimized/flipchart-native/p006-espejo.png` | `espejo` | `/audio/voz/vocabulario/espejo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.6 | `vocab` | Ema | `/cartilla/art/optimized/flipchart-native/p006-ema.png` | `ema` | `/audio/voz/vocabulario/ema.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.6 | `vocab` | estrella | `/cartilla/art/optimized/flipchart-native/p006-estrella.png` | `estrella` | `/audio/voz/vocabulario/estrella.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.6 | `vocab` | erizo | `/cartilla/art/optimized/flipchart-native/p006-erizo.png` | `erizo` | `/audio/voz/vocabulario/erizo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.6 | `vocab` | escalera | `/cartilla/art/optimized/flipchart-native/p006-escalera.png` | `escalera` | `/audio/voz/vocabulario/escalera.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.6 | `scene` | niña distraída | `/cartilla/art/optimized/flipchart-native/p006-scene.png` | `niña distraída` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.7 | `vocab` | imán | `/cartilla/art/optimized/flipchart-native/p007-iman.png` | `imán` | `/audio/voz/vocabulario/imán.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.7 | `vocab` | iglú | `/cartilla/art/optimized/flipchart-native/p007-iglu.png` | `iglú` | `/audio/voz/vocabulario/iglú.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.7 | `vocab` | indio | `/cartilla/art/optimized/flipchart-native/p007-indio.png` | `indio` | `/audio/voz/vocabulario/indio.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.7 | `vocab` | insecto | `/cartilla/art/optimized/flipchart-native/p007-insecto.png` | `insecto` | `/audio/voz/vocabulario/insecto.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.7 | `vocab` | isla | `/cartilla/art/optimized/flipchart-native/p007-isla.png` | `isla` | `/audio/voz/vocabulario/isla.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.7 | `vocab` | Irma | `/cartilla/art/optimized/flipchart-native/p007-irma.png` | `irma` | `/audio/voz/vocabulario/irma.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.7 | `scene` | nina llorona | `/cartilla/art/optimized/flipchart-native/p007-scene.png` | `nina llorona` | `/audio/voz/vocabulario/nina-llorona.mp3` | FlipChartPage + installPictureAudio | RECORDED (scene) |
| FC p.8 | `vocab` | uno | `/cartilla/art/optimized/flipchart-native/p008-uno.png` | `uno` | `/audio/voz/vocabulario/uno.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.8 | `vocab` | uva | `/cartilla/art/optimized/flipchart-native/p008-uva.png` | `uva` | `/audio/voz/vocabulario/uva.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.8 | `vocab` | urraca | `/cartilla/art/optimized/flipchart-native/p008-urraca.png` | `urraca` | `/audio/voz/vocabulario/urraca.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.8 | `vocab` | unicornio | `/cartilla/art/optimized/flipchart-native/p008-unicornio.png` | `unicornio` | `/audio/voz/vocabulario/unicornio.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.8 | `vocab` | uniforme | `/cartilla/art/optimized/flipchart-native/p008-uniforme.png` | `uniforme` | `/audio/voz/vocabulario/uniforme.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.8 | `vocab` | Ulises | `/cartilla/art/optimized/flipchart-native/p008-ulises.png` | `ulises` | `/audio/voz/vocabulario/ulises.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.8 | `scene` | brujita | `/cartilla/art/optimized/flipchart-native/p008-scene.png` | `brujita` | `/audio/voz/vocabulario/brujita.mp3` | FlipChartPage + installPictureAudio | RECORDED (scene) |
| FC p.9 | `vocab` | mamá | `/cartilla/art/optimized/flipchart-native/p009-mama.png` | `mamá` | `/audio/voz/vocabulario/mamá.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.9 | `vocab` | amo | `/cartilla/art/optimized/flipchart-native/p009-amo.png` | `amo` | `/audio/voz/vocabulario/amo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.9 | `vocab` | mima | `/cartilla/art/optimized/flipchart-native/p009-mima.png` | `mima` | `/audio/voz/vocabulario/mima.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.9 | `vocab` | Meme | `/cartilla/art/optimized/flipchart-native/p009-meme.png` | `meme` | `/audio/voz/vocabulario/meme.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.9 | `vocab` | Mumi | `/cartilla/art/optimized/flipchart-native/p009-mumi.png` | `mumi` | `/audio/voz/vocabulario/mumi.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.9 | `scene` | toro m | `/cartilla/art/optimized/flipchart-native/p009-scene.png` | `toro m` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.11 | `scene` | mi mama scene | `/cartilla/art/optimized/flipchart-native/p011-scene.png` | `mi mama scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.12 | `vocab` | papá | `/cartilla/art/optimized/flipchart-native/p012-papa.png` | `papá` | `/audio/voz/vocabulario/papá.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.12 | `vocab` | pie | `/cartilla/art/optimized/flipchart-native/p012-pie.png` | `pie` | `/audio/voz/vocabulario/pie.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.12 | `vocab` | Pepe | `/cartilla/art/optimized/flipchart-native/p012-pepe.png` | `pepe` | `/audio/voz/vocabulario/pepe.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.12 | `vocab` | puma | `/cartilla/art/optimized/flipchart-native/p012-puma.png` | `puma` | `/audio/voz/vocabulario/puma.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.12 | `vocab` | pomo | `/cartilla/art/optimized/flipchart-native/p012-pomo.png` | `pomo` | `/audio/voz/vocabulario/pomo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.12 | `scene` | pollito p | `/cartilla/art/optimized/flipchart-native/p012-scene.png` | `pollito p` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.14 | `scene` | mi papa scene | `/cartilla/art/optimized/flipchart-native/p014-scene.png` | `mi papa scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.15 | `vocab` | Sesi | `/cartilla/art/optimized/flipchart-native/p015-sesi.png` | `sesi` | `/audio/voz/vocabulario/sesi.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.15 | `vocab` | sopa | `/cartilla/art/optimized/flipchart-native/p015-sopa.png` | `sopa` | `/audio/voz/vocabulario/sopa.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.15 | `vocab` | sapo | `/cartilla/art/optimized/flipchart-native/p015-sapo.png` | `sapo` | `/audio/voz/vocabulario/sapo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.15 | `vocab` | pisa | `/cartilla/art/optimized/flipchart-native/p015-pisa.png` | `pisa` | `/audio/voz/vocabulario/pisa.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.15 | `vocab` | Susi | `/cartilla/art/optimized/flipchart-native/p015-susi.png` | `susi` | `/audio/voz/vocabulario/susi.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.15 | `scene` | serpiente s | `/cartilla/art/optimized/flipchart-native/p015-scene.png` | `serpiente s` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.17 | `scene` | sapo samapo scene | `/cartilla/art/optimized/flipchart-native/p017-scene.png` | `sapo samapo scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.18 | `vocab` | tomate | `/cartilla/art/optimized/flipchart-native/p018-tomate.webp` | `tomate` | `/audio/voz/vocabulario/tomate.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.18 | `vocab` | tapa | `/cartilla/art/optimized/flipchart-native/p018-tapa.webp` | `tapa` | `/audio/voz/vocabulario/tapa.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.18 | `vocab` | topo | `/cartilla/art/optimized/flipchart-native/p018-topo.webp` | `topo` | `/audio/voz/vocabulario/topo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.18 | `vocab` | tipi | `/cartilla/art/optimized/flipchart-native/p018-tipi.webp` | `tipi` | `/audio/voz/vocabulario/tipi.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.18 | `vocab` | Tuto | `/cartilla/art/optimized/flipchart-native/p018-tuto.webp` | `tuto` | `/audio/voz/vocabulario/tuto.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.18 | `scene` | nino tambor t | `/cartilla/art/optimized/flipchart-native/p018-scene.png` | `nino tambor t` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.20 | `scene` | sopa de pato scene | `/cartilla/art/optimized/flipchart-native/p020-scene.png` | `sopa de pato scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.21 | `vocab` | Didi | `/cartilla/art/optimized/flipchart-native/p021-didi.webp` | `didi` | `/audio/voz/vocabulario/didi.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.21 | `vocab` | dados | `/cartilla/art/optimized/flipchart-native/p021-dados.webp` | `dados` | `/audio/voz/vocabulario/dados.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.21 | `vocab` | dedo | `/cartilla/art/optimized/flipchart-native/p021-dedo.webp` | `dedo` | `/audio/voz/vocabulario/dedo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.21 | `vocab` | doce | `/cartilla/art/optimized/flipchart-native/p021-doce.webp` | `doce` | `/audio/voz/vocabulario/doce.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.21 | `vocab` | Dunia | `/cartilla/art/optimized/flipchart-native/p021-dunia.webp` | `dunia` | `/audio/voz/vocabulario/dunia.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.21 | `scene` | campana d | `/cartilla/art/optimized/flipchart-native/p021-scene.png` | `campana d` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.23 | `scene` | made y papa scene | `/cartilla/art/optimized/flipchart-native/p023-scene.png` | `made y papa scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.24 | `vocab` | maleta | `/cartilla/art/optimized/flipchart-native/p024-maleta.webp` | `maleta` | `/audio/voz/vocabulario/maleta.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.24 | `vocab` | lata | `/cartilla/art/optimized/flipchart-native/p024-lata.webp` | `lata` | `/audio/voz/vocabulario/lata.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.24 | `vocab` | Luli | `/cartilla/art/optimized/flipchart-native/p024-luli.webp` | `luli` | `/audio/voz/vocabulario/luli.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.24 | `vocab` | loma | `/cartilla/art/optimized/flipchart-native/p024-loma.webp` | `loma` | `/audio/voz/vocabulario/loma.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.24 | `vocab` | Lala | `/cartilla/art/optimized/flipchart-native/p024-lala.png` | `lala` | `/audio/voz/vocabulario/lala.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.24 | `scene` | nina l | `/cartilla/art/optimized/flipchart-native/p024-scene.png` | `nina l` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.26 | `scene` | leo lee gretel scene | `/cartilla/art/optimized/flipchart-native/p026-scene.png` | `leo lee gretel scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.27 | `vocab` | nido | `/cartilla/art/optimized/flipchart-native/p027-nido.png` | `nido` | `/audio/voz/vocabulario/nido.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.27 | `vocab` | nudo | `/cartilla/art/optimized/flipchart-native/p027-nudo.png` | `nudo` | `/audio/voz/vocabulario/nudo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.27 | `vocab` | mono | `/cartilla/art/optimized/flipchart-native/p027-mono.png` | `mono` | `/audio/voz/vocabulario/mono.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.27 | `vocab` | Napi | `/cartilla/art/optimized/flipchart-native/p027-napi.png` | `napi` | `/audio/voz/vocabulario/napi.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.27 | `vocab` | tenedor | `/cartilla/art/optimized/flipchart-native/p027-tenedor.png` | `tenedor` | `/audio/voz/vocabulario/tenedor.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.27 | `scene` | ternero n | `/cartilla/art/optimized/flipchart-native/p027-scene.png` | `ternero n` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.29 | `scene` | nino nada scene | `/cartilla/art/optimized/flipchart-native/p029-scene.png` | `nino nada scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.30 | `vocab` | piñata | `/cartilla/art/optimized/flipchart-native/p030-pinata.png` | `piñata` | `/audio/voz/vocabulario/piñata.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.30 | `vocab` | Ñuno | `/cartilla/art/optimized/flipchart-native/p030-nuno.png` | `ñuno` | `/audio/voz/vocabulario/ñuno.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.30 | `vocab` | niñito | `/cartilla/art/optimized/flipchart-native/p030-ninito.png` | `niñito` | `/audio/voz/vocabulario/niñito.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.30 | `vocab` | moño | `/cartilla/art/optimized/flipchart-native/p030-mono.png` | `moño` | `/audio/voz/vocabulario/moño.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.30 | `vocab` | Meñe | `/cartilla/art/optimized/flipchart-native/p030-mene.png` | `meñe` | `/audio/voz/vocabulario/meñe.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.30 | `scene` | nina enmarcada ny | `/cartilla/art/optimized/flipchart-native/p030-scene.png` | `nina enmarcada ny` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.32 | `scene` | nina suena scene | `/cartilla/art/optimized/flipchart-native/p032-scene.png` | `nina suena scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.33 | `vocab` | Beba | `/cartilla/art/optimized/flipchart-native/p033-beba.png` | `beba` | `/audio/voz/vocabulario/beba.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.33 | `vocab` | Bubi | `/cartilla/art/optimized/flipchart-native/p033-bubi.png` | `bubi` | `/audio/voz/vocabulario/bubi.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.33 | `vocab` | bate | `/cartilla/art/optimized/flipchart-native/p033-bate.png` | `bate` | `/audio/voz/vocabulario/bate.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.33 | `vocab` | bota | `/cartilla/art/optimized/flipchart-native/p033-bota.png` | `bota` | `/audio/voz/vocabulario/bota.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.33 | `vocab` | bebita | `/cartilla/art/optimized/flipchart-native/p033-bebita.png` | `bebita` | `/audio/voz/vocabulario/bebita.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.33 | `scene` | burro b | `/cartilla/art/optimized/flipchart-native/p033-scene.png` | `burro b` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.35 | `scene` | sube la bola scene | `/cartilla/art/optimized/flipchart-native/p035-scene.png` | `sube la bola scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.36 | `vocab` | vaso | `/cartilla/art/optimized/flipchart-native/p036-vaso.png` | `vaso` | `/audio/voz/vocabulario/vaso.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.36 | `vocab` | vela | `/cartilla/art/optimized/flipchart-native/p036-vela.png` | `vela` | `/audio/voz/vocabulario/vela.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.36 | `vocab` | Vita | `/cartilla/art/optimized/flipchart-native/p036-vita.png` | `vita` | `/audio/voz/vocabulario/vita.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.36 | `vocab` | pavo | `/cartilla/art/optimized/flipchart-native/p036-pavo.png` | `pavo` | `/audio/voz/vocabulario/pavo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.36 | `vocab` | Vuli | `/cartilla/art/optimized/flipchart-native/p036-vuli.png` | `vuli` | `/audio/voz/vocabulario/vuli.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.36 | `scene` | viento v | `/cartilla/art/optimized/flipchart-native/p036-scene.png` | `viento v` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.38 | `scene` | mi bote de vela scene | `/cartilla/art/optimized/flipchart-native/p038-scene.png` | `mi bote de vela scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.39 | `vocab` | rana | `/cartilla/art/optimized/flipchart-native/p039-rana.png` | `rana` | `/audio/voz/vocabulario/rana.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.39 | `vocab` | remos | `/cartilla/art/optimized/flipchart-native/p039-remos.png` | `remos` | `/audio/voz/vocabulario/remos.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.39 | `vocab` | Rita | `/cartilla/art/optimized/flipchart-native/p039-rita.png` | `rita` | `/audio/voz/vocabulario/rita.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.39 | `vocab` | rosa | `/cartilla/art/optimized/flipchart-native/p039-rosa.png` | `rosa` | `/audio/voz/vocabulario/rosa.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.39 | `vocab` | rueda | `/cartilla/art/optimized/flipchart-native/p039-rueda.png` | `rueda` | `/audio/voz/vocabulario/rueda.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.39 | `scene` | raton r | `/cartilla/art/optimized/flipchart-native/p039-scene.png` | `raton r` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.41 | `scene` | rosca manolo scene | `/cartilla/art/optimized/flipchart-native/p041-scene.png` | `rosca manolo scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.42 | `vocab` | burro | `/cartilla/art/optimized/flipchart-native/p042-burro.png` | `burro` | `/audio/voz/vocabulario/burro.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.42 | `vocab` | carrusel | `/cartilla/art/optimized/flipchart-native/p042-carrusel.png` | `carrusel` | `/audio/voz/vocabulario/carrusel.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.42 | `vocab` | torre | `/cartilla/art/optimized/flipchart-native/p042-torre.png` | `torre` | `/audio/voz/vocabulario/torre.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.42 | `vocab` | barril | `/cartilla/art/optimized/flipchart-native/p042-barril.png` | `barril` | `/audio/voz/vocabulario/barril.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.42 | `vocab` | Tierra | `/cartilla/art/optimized/flipchart-native/p042-tierra.png` | `tierra` | `/audio/voz/vocabulario/tierra.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.42 | `scene` | carro rr | `/cartilla/art/optimized/flipchart-native/p042-scene.png` | `carro rr` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.44 | `scene` | rapido arriba scene | `/cartilla/art/optimized/flipchart-native/p044-scene.png` | `rapido arriba scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.45 | `vocab` | gaveta | `/cartilla/art/optimized/flipchart-native/p045-gaveta.png` | `gaveta` | `/audio/voz/vocabulario/gaveta.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.45 | `vocab` | gusano | `/cartilla/art/optimized/flipchart-native/p045-gusano.png` | `gusano` | `/audio/voz/vocabulario/gusano.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.45 | `vocab` | Goloso | `/cartilla/art/optimized/flipchart-native/p045-goloso.png` | `goloso` | `/audio/voz/vocabulario/goloso.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.45 | `vocab` | gorra | `/cartilla/art/optimized/flipchart-native/p045-gorra.png` | `gorra` | `/audio/voz/vocabulario/gorra.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.45 | `vocab` | mago | `/cartilla/art/optimized/flipchart-native/p045-mago.png` | `mago` | `/audio/voz/vocabulario/mago.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.45 | `scene` | saltamontes g | `/cartilla/art/optimized/flipchart-native/p045-scene.png` | `saltamontes g` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.47 | `scene` | gato enamorado scene | `/cartilla/art/optimized/flipchart-native/p047-scene.png` | `gato enamorado scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.48 | `vocab` | foto | `/cartilla/art/optimized/flipchart-native/p048-foto.png` | `foto` | `/audio/voz/vocabulario/foto.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.48 | `vocab` | fideos | `/cartilla/art/optimized/flipchart-native/p048-fideos.png` | `fideos` | `/audio/voz/vocabulario/fideos.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.48 | `vocab` | familia | `/cartilla/art/optimized/flipchart-native/p048-familia.png` | `familia` | `/audio/voz/vocabulario/familia.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.48 | `vocab` | Felo | `/cartilla/art/optimized/flipchart-native/p048-felo.png` | `felo` | `/audio/voz/vocabulario/felo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.48 | `vocab` | funda | `/cartilla/art/optimized/flipchart-native/p048-funda.png` | `funda` | `/audio/voz/vocabulario/funda.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.48 | `scene` | flor abeja f | `/cartilla/art/optimized/flipchart-native/p048-scene.png` | `flor abeja f` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.50 | `scene` | a la fiesta scene | `/cartilla/art/optimized/flipchart-native/p050-scene.png` | `a la fiesta scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.51 | `vocab` | jicotea | `/cartilla/art/optimized/flipchart-native/p051-jicotea.png` | `jicotea` | `/audio/voz/vocabulario/jicotea.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.51 | `vocab` | jugo | `/cartilla/art/optimized/flipchart-native/p051-jugo.png` | `jugo` | `/audio/voz/vocabulario/jugo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.51 | `vocab` | Jesús | `/cartilla/art/optimized/flipchart-native/p051-jesus.png` | `jesús` | `/audio/voz/vocabulario/jesús.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.51 | `vocab` | ajo | `/cartilla/art/optimized/flipchart-native/p051-ajo.png` | `ajo` | `/audio/voz/vocabulario/ajo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.51 | `vocab` | jarra | `/cartilla/art/optimized/flipchart-native/p051-jarra.png` | `jarra` | `/audio/voz/vocabulario/jarra.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.51 | `scene` | jirafa j | `/cartilla/art/optimized/flipchart-native/p051-scene.png` | `jirafa j` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.53 | `scene` | jicotea jabela scene | `/cartilla/art/optimized/flipchart-native/p053-scene.png` | `jicotea jabela scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.54 | `vocab` | cuna | `/cartilla/art/optimized/flipchart-native/p054-cuna.png` | `cuna` | `/audio/voz/vocabulario/cuna.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.54 | `vocab` | conejo | `/cartilla/art/optimized/flipchart-native/p054-conejo.png` | `conejo` | `/audio/voz/vocabulario/conejo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.54 | `vocab` | casa | `/cartilla/art/optimized/flipchart-native/p054-casa.png` | `casa` | `/audio/voz/vocabulario/casa.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.54 | `vocab` | cubo | `/cartilla/art/optimized/flipchart-native/p054-cubo.png` | `cubo` | `/audio/voz/vocabulario/cubo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.54 | `vocab` | Catalina | `/cartilla/art/optimized/flipchart-native/p054-catalina.png` | `catalina` | `/audio/voz/vocabulario/catalina.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.54 | `scene` | gallina c | `/cartilla/art/optimized/flipchart-native/p054-scene.png` | `gallina c` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.56 | `scene` | los caramelos scene | `/cartilla/art/optimized/flipchart-native/p056-caramelos.webp` | `los caramelos scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.57 | `vocab` | yate | `/cartilla/art/optimized/flipchart-native/p057-yate.png` | `yate` | `/audio/voz/vocabulario/yate.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.57 | `vocab` | yema | `/cartilla/art/optimized/flipchart-native/p057-yema.png` | `yema` | `/audio/voz/vocabulario/yema.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.57 | `vocab` | Yayita | `/cartilla/art/optimized/flipchart-native/p057-yayita.png` | `yayita` | `/audio/voz/vocabulario/yayita.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.57 | `vocab` | mayúscula | `/cartilla/art/optimized/flipchart-native/p057-mayuscula.png` | `mayúscula` | `/audio/voz/vocabulario/mayúscula.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.57 | `vocab` | yoyo | `/cartilla/art/optimized/flipchart-native/p057-yoyo.png` | `yoyo` | `/audio/voz/vocabulario/yoyo.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.57 | `scene` | nino yoyo y | `/cartilla/art/optimized/flipchart-native/p057-scene.png` | `nino yoyo y` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.59 | `scene` | yate de yayo scene | `/cartilla/art/optimized/flipchart-native/p059-scene.png` | `yate de yayo scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.60 | `vocab` | zapato | `/cartilla/art/optimized/flipchart-native/p060-zapato.png` | `zapato` | `/audio/voz/vocabulario/zapato.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.60 | `vocab` | zig-zag | `/cartilla/art/optimized/flipchart-native/p060-zigzag.png` | `zig-zag` | `/audio/voz/vocabulario/zig-zag.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.60 | `vocab` | zorro | `/cartilla/art/optimized/flipchart-native/p060-zorro.png` | `zorro` | `/audio/voz/vocabulario/zorro.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.60 | `vocab` | zepelín | `/cartilla/art/optimized/flipchart-native/p060-zepelin.png` | `zepelín` | `/audio/voz/vocabulario/zepelín.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.60 | `vocab` | Zulema | `/cartilla/art/optimized/flipchart-native/p060-zulema.png` | `zulema` | `/audio/voz/vocabulario/zulema.mp3` | InteractiveFlipchartOverlay + LivingIllustration | RECORDED |
| FC p.60 | `scene` | abejas z | `/cartilla/art/optimized/flipchart-native/p060-scene.png` | `abejas z` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
| FC p.62 | `scene` | carro calabaza scene | `/cartilla/art/optimized/flipchart-native/p062-scene.png` | `carro calabaza scene` | `—` | FlipChartPage + installPictureAudio | SILENT (missing recording) |
