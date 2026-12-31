# Butterfly Garden verification

- Local Node 22.24.0 typecheck passed. Unit tests passed 11/11 and Chromium tests passed 8/8.
- At 1366×768 the base version clipped about 36 px of the watering can. The revised version fits the entire can, with about 9 px below it before the garden edge.
- At 390×844 the original board control continues to show the full can. The test checks the can stays inside the viewport.
- The original 360×249 watering-can PNG is byte-for-byte unchanged. Both recordings show a correct word and the can advancing to the next word. Missing audio remains silent.
- No GitHub Actions run. The owner reports that Actions is billing-locked.

Phone [before](phone-before.png) · [after](phone-after.png) · [motion](phone-motion.webm)

Desktop [before](desktop-before.png) · [after](desktop-after.png) · [motion](desktop-motion.webm)
