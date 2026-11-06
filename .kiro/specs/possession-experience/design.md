# Design: Possession Experience

## Components (planned, `apps/web/src/world/`)
| Component | Role |
|---|---|
| `SceneRoot` | Loads the room template and objects, and places characters |
| `GhostCamera` | Free orbit/fly camera for ghost view |
| `PossessionCamera` | Animates to and holds the character viewpoint |
| `PossessionTransition` | Orchestrates the camera path, distortion pass and effect cross-blend |
| `CharacterFigure` | Mannequin, pose, hover glow, click target |
| `effects/FogVolume` | Volumetric fog masked over `blindSpots` |
| `effects/FocusPass` | Depth-of-field driven by `focus` / `peripheral` |
| `effects/EmotionGrade` | Colour-grade LUT blend per emotion |
| `effects/GhostText` | 3D handwritten assumption text with drift and crack states |
| `effects/InspectOutline` | Candle-glow outline on inspectables |

## Transition timeline (1.8 s)
| t (s) | Event |
|---|---|
| 0.0 | Freeze input. Ghost camera eases towards the character's head. |
| 0.6 | Distortion pass ramps up (chromatic aberration, radial blur, desaturate to black) |
| 0.9 | **Peak:** swap `PerceptionLayers`, snap the camera to the viewpoint |
| 0.9–1.5 | Distortion ramps down while fog and focus fade in |
| 1.5–1.8 | Ghost text writes in. Heartbeat audio starts. Input restored. |

## Data flow
`store.requestPossession(id)` → engine `resolvePerception` → `store.perception` → effect components subscribe to their slice. Effects never read `scene.characters[].belief` directly.

## Performance strategy
- Fog uses a screen-space approach with an object-ID mask, not true raymarched volumes, unless the budget allows.
- The emotion grade is a single LUT pass, combined with the vignette.
- Ghost text is a troika SDF text instance per assumption (max ~6 visible).
