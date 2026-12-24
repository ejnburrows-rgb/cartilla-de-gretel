# Payaso Chano verification

- Base `cc792b81`. Existing artwork and juggling source imported from `work/assets-motion` at `6f13c412`.
- Local Node 22.24.0 typecheck passed. The juggle, catch and completion unit tests passed 15/15.
- Local Chromium passed 5/5, including portrait and landscape phone emulation, desktop, projector, earned completion, replay and touch drag followed by a tap.
- The final browser run used one worker and a 150-second budget. The default 30-second cold Vite run passed 1/5 and timed out at navigation in the four recorded completion scenarios.
- Production source has no browser speech synthesis calls. The word control uses approved recordings where available. Unverified sound effects were excluded.
- No GitHub Actions run. The owner reports that Actions is billing-locked.

[Phone screenshot](phone.png) · [Phone motion](phone-motion.webm) · [Phone frame positions](phone-motion-frames.json)

[Desktop screenshot](desktop.png) · [Desktop motion](desktop-motion.webm) · [Desktop frame positions](desktop-motion-frames.json)
