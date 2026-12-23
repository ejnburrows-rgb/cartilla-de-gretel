# Speed Reader verification

- Local Node 22.24.0 typecheck passed. The taught-order, core games and Speed Reader tests passed 47/47.
- Chromium passed 2/2 full rounds at phone 390×844 and desktop 1366×768. All 18 words were marked, one practice round was saved, and replay reset the screen without incrementing the saved count.
- The exact finish event in the unit test is an exercise event with `completed: true`. The timed route made no media requests, and production source has no browser speech synthesis calls.
- No GitHub Actions run. The owner reports that Actions is billing-locked.

Phone [reading](phone-reading.png) · [completion](phone-completed.png) · [motion](phone-motion.webm)

Desktop [reading](desktop-reading.png) · [completion](desktop-completed.png) · [motion](desktop-motion.webm)
