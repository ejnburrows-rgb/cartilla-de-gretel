# Which pictures speak (pages 8, 11, 13, 14, 17)

Every picture was tapped at 390 (touch) and 1366 (mouse) in the test copy; `picture-sounds.json` lists the sound file each tap started. "Started" means the file began to play. Nobody listened to it here.

| Finding | Where | Why (code) |
|---|---|---|
| **Confirmed: the page 14 iguana example says nothing.** The same iguana on page 13 plays `iguana.mp3` | page 14 | The example is drawn as an already-answered picture, and answered pictures are switched off: `disabled={isMarked}`, `src/cartilla/interactions/PencilConnector.tsx:1076`. A switched-off button ignores the tap |
| **The other three example pictures are silent too** | page 8 abeja, page 11 escalera, page 17 uña | same line |
| Any picture goes silent once the child has answered it | pages 8, 11, 13, 14, 17 | same reason |
| Page 11 abrigo says nothing | page 11 | `abrigo.mp3` exists, but this page uses `faithful/leccion-1/abrigo.webp`, which is missing from the abrigo entry in `src/content/picture-vocabulary.json:34` |
| Page 17 oso said "audio not available" on both taps | page 17 | the tap landed while the bear was blinking; the blink picture is listed under a different name with no recording (`picture-vocabulary.json:973`) |
| Two more pictures are not linked to a name, from the data only, not tapped | page 7 abeja (`abeja.jpg`), ojo (`ojo.png`) | not in `picture-vocabulary.json` for those files |

In `picture-sounds.json`, page 13 lists some pictures twice (the page keeps a second hidden layer) and oso and the last uno were missed because the page was zoomed or turning at that moment. Those rows are test limits, not faults.

No sound file or code was changed. None of these is on the approved list.

## Recordings for the owner to listen to

All eleven files exist and are linked. Lengths are normal for one word. **Whether they sound right is for a person to judge.**

| Word | File in `public/audio/voz/vocabulario/` | Seconds |
|---|---|---|
| iguana | iguana.mp3 | 1.57 |
| cubo | cubo.mp3 | 1.37 |
| tipi | tipi.mp3 | 1.26 |
| zorro | zorro.mp3 | 1.49 |
| yate | yate.mp3 | 1.49 |
| gaveta | gaveta.mp3 | 1.45 |
| aguja | aguja.mp3 | 1.65 |
| globo | globo.mp3 | 1.45 |
| oreja | oreja.mp3 | 1.84 |
| yayita | yayita.mp3 | 1.77 |
| rana | rana.mp3 | 1.59 |
