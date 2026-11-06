---
inclusion: fileMatch
fileMatchPattern: ["apps/web/src/world/**", "apps/web/src/ui/**", "apps/web/src/audio/**"]
---

# Visual Language: "Haunted Still Life"

Applies to all World and UI work. The full guide is in `docs/03-design/visual-language.md`.

- Horror comes from **stillness** (frozen time, suspended dust, still flames), never from gore or jump scares.
- Every effect must mean something: fog = unknown, sharpness = attention, ghost text = assumption, cracks = curse.
- Colour tokens: `--void #0B0A10`, `--mist #8D8A99`, `--bone #E9E4D8`, `--candle #F2A541`, `--ecto #7FE0C4`, `--curse #9B2D4A`, `--truth #F7F1E1`.
- Fonts: Cinzel Decorative (titles only), Inter (UI/body), Caveat (ghost text), IBM Plex Mono (evidence).
- Body text ≥ 16 px, contrast ≥ 4.5:1, text never directly over busy effects.
- Possession dive is 1.8 s. Leave body is 1.2 s. Shatter fragments drift **upward**. Reduced motion uses a 0.6 s crossfade.
- At most 4 perception effects active at once. Priority: fog, focus, ghost text, emotion grade.
