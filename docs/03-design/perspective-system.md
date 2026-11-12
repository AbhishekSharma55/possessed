# Perspective System

How a character's **belief state** (data) becomes a **perception** (pixels and sound). Both halves belong to the Perception feature (Person A); Person B's inspect feature consumes `PerceptionLayers.inspectables`. This document is the bridge between the two workstreams.

## Pipeline

```mermaid
flowchart LR
    S[Scene JSON] --> BS[Belief state<br/>of possessed character]
    BS --> R[Perception resolver<br/>engine/perception.ts]
    R --> PL[Perception layers<br/>plain data]
    PL --> V[Visual layers<br/>features/perception]
    PL --> AU[Audio mix<br/>features/audio]
    PL --> UI[HUD and ghost text<br/>features/perception]
```

The **perception resolver** is a pure function:

```
resolvePerception(scene, characterId) → PerceptionLayers
```

It contains **no rendering code**. The renderer only reads `PerceptionLayers`. Because of this split, Person B can test perception logic without a GPU and Person A can build visuals against mock data on day 1.

## Layers

| Layer | Driven by (belief state) | Visual result | Audio result |
|---|---|---|---|
| **Viewpoint** | `position`, `eyeHeight`, `lookAt` | Camera placement | Listener position |
| **Focus** | `saw[]` with `attention: high` | Sharp, slightly brighter objects | — |
| **Peripheral** | `saw[]` with `attention: low` | Soft blur | — |
| **Blind spot** | Objects not in `saw[]` | Volumetric fog. Objects inside are hidden. | — |
| **Hearing** | `heard[]` with `clarity` and optional `fragment` | Subtitles. Partial lines glitch at the edges. | Clear vs. low-pass filtered |
| **Assumptions** | `assumptions[]` | Handwritten ghost text anchored near `anchorObjectId` | Faint whisper on first view |
| **Emotion** | `emotion` | Colour grade, vignette strength | Heartbeat rate |
| **Inner thought** | `innerThought` | One HUD line, so the renderer never reads belief data | — |
| **Inspectables** | `evidence[]` with `visibleTo` containing this character | Candle-glow outline, clickable | Soft chime on hover |

## Rules

1. **No information leaks.** Evidence must never render, outline or appear in hover text for a character not listed in its `visibleTo`. A Kiro hook checks this on every scene file (see `.kiro/hooks/`).
2. **The ghost view shows no belief data.** Ghost view shows only positions and names, never assumptions or evidence.
3. **Fog hides, it does not delete.** Objects inside a blind spot still exist in the scene graph and are only visually occluded, so possession switches stay instant.
4. **Exposed assumptions change appearance.** Once an assumption is exposed, it renders cracked and dimmed when that character is possessed again. This shows progress.
5. **Budget.** At most 4 perception effects can be active at once, to protect frame rate. The order of priority is fog, focus, ghost text, emotion grade.
