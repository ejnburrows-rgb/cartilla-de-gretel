# Syllable circles: today and a proposal (mockup only)

**Nothing changed in the app.** The proposal was applied inside the browser to take these pictures.

`circles-390.jpg` and `circles-1366.jpg` show all four words; `page76-390.jpg` and `page76-1366.jpg` show the whole page.

How much of the letters the green line covers (`measurements.json`):

| Word | Phone today | Phone proposal | Laptop today | Laptop proposal |
|---|---|---|---|---|
| page 20 mami | 12.2% | 0% | 6.3% | 0% |
| page 48 maña | 10.9% | 0% | 0.9% | 0% |
| page 76 jaba | 8.8% | 0.3% | 1.7% | 0.2% |
| page 84 yate | 15.8% | 1.0% | 8.3% | 0% |

**Cause:** the circle is placed by counting letters as if all were equally wide (`src/cartilla/interactions/SyllableWordCircle.tsx`, `overlayFor`). An "m" is much wider than a "j".

**Proposal:** measure the real letters, make the circle a little wider and shorter, and open a small space between the circled syllable and the rest of the word once it is circled. That small letter movement is the visible change the owner needs to approve.

If approved, these stay the same: a wrong answer turns red for about 4 seconds with no change to the score, and the October 8 automatic zoom.
