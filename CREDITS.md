# Credits

Third-party assets and libraries used by POSSESSED, with their licenses. Add every new asset here in the same pull request that adds it.

## Fonts (self-hosted in `apps/web/src/design-system/fonts/`, see `OFL.txt` there)

| Font | Use | License |
|---|---|---|
| Cinzel Decorative | Titles | SIL Open Font License 1.1 |
| Inter | UI and body text | SIL Open Font License 1.1 |
| Caveat | Ghost text (assumptions) | SIL Open Font License 1.1 |
| IBM Plex Mono | Evidence cards | SIL Open Font License 1.1 |

## 3D models, textures and sounds

None from third parties. Rooms, furniture and clothed figures are built from geometry in code. Textures (wood, tiles, plaster, fabric, rugs, window views) are painted on a canvas at runtime. Every sound is synthesised with the Web Audio API. If models or sounds are added later (for example CC0 packs), list each one here with its source URL and license.

## Main libraries

| Library | License |
|---|---|
| React, React DOM | MIT |
| three.js | MIT |
| React Three Fiber, drei | MIT |
| Zustand | MIT |
| Zod | MIT |
| Vite, Vitest | MIT |
| Anthropic TypeScript SDK | MIT |

Full dependency licenses are in `pnpm-lock.yaml` and each package's own license file.
