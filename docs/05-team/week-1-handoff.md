# Week 1 Handoff: Person A → Person B

What Person A built for the week 1 shared base (S1–S4), how to use it, and what you need to replace once your S6–S8 work lands. Coding rules are still in [AGENTS.md](../../AGENTS.md).

## Branches (one PR each)

| Branch | Deliverable | Label | Unblocks |
|---|---|---|---|
| `chore/monorepo-scaffold` | S1: pnpm workspace, Vite + React 18 + TS strict, ESLint, Prettier, Vitest | — | Your S6 (schema package), S8 (store), S9 (CI) |
| `ui-kit/design-system` | S2: tokens, self-hosted fonts, motion, all primitives, `ScreenShell`, `Hud` slots | `ui-kit` | Your UI work |
| `ui-kit/world-core` | S3: `SceneCanvas`, asset registry, `CharacterFigure`, `EffectsBudget`, `useCalmMode`, settings slice. S4: test room. `AGENTS.md` update | `ui-kit` | Your 3D work |

Each branch is stacked on the one above it. Merge them in this order.

Commands from the repo root: `pnpm i`, `pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.

## Versions that matter

The stack is React 18, so the 3D libraries are pinned to the last majors that support it: `@react-three/fiber@8`, `@react-three/drei@9`, `@react-three/postprocessing@2`, `postprocessing@6`, `three@0.170`. Don't upgrade them to R3F 9 / drei 10 / postprocessing 3, which need React 19.

TypeScript is 6.0 because `typescript-eslint` does not support 7 yet.

## How to use the shared areas

**HUD.** Render into a named slot from anywhere. A wrong slot name fails to compile.

```tsx
<HudSlot name="bottomRight"><GrimoireButton /></HudSlot>
```

Slots: `topLeft`, `topRight`, `bottomLeft`, `bottomCenter`, `bottomRight`.

**Screens.** Wrap full screens in `<ScreenShell label="Grimoire">` and register them in `app/screens.ts`. Modal layers use `<Overlay open onClose title>`, which traps focus and restores it on close. Esc is not bound inside `Overlay`; the global key handler in `app/` will do that.

**3D content.** Never create a `<Canvas>`. From any screen:

```tsx
<SceneContent>
  <InspectOutline />
</SceneContent>
```

**Assets.** Use keys only: `<Asset assetKey="gift-box" />`, `useAsset(key)`, `<RoomLoader roomTemplate="apartment-living" />`. Unknown keys render a curse-coloured wireframe box and warn once. `listAssetKeys()` returns `{ rooms, models, props, poses }`. This is the fixed list to send to the AI prompt for Your Story mode (ADR-0004).

**Characters.** `<CharacterFigure modelKey pose position rotationY glow onPointerOver onPointerOut onClick />` takes plain props, not `Scene` types.

**Effects.** Register a postprocessing effect with the budget. Pass a memoised element, or the effect re-registers on every render.

```tsx
// Not `dispose={null}`: R3F copies it onto the object, so your own effect.dispose() would crash.
const element = useMemo(() => <primitive object={effect} />, [effect]);
useEffectSlot("inspect-outline", "other", element);
```

Priorities: `fog` > `focus` > `ghost-text` > `emotion-grade` > `other`. Only the top 4 render. `useEffectsBudgetStatus()` shows which effects are active.

**Calm mode.** `useCalmMode()` is true if the OS asks for reduced motion or the setting is on. Every animation needs a branch for it. DOM motion handles itself: the motion tokens collapse to the crossfade under `<html data-calm-mode>`, which `App.tsx` keeps in sync.

**Colours in 3D.** Use `palette`, `emotionTints`, `materials` and `mix()` from `@/world/core`. Never write a raw hex value. A parity test fails if these drift from `tokens.css`.

**Settings slice (yours to wire).** `apps/web/src/state/slices/settings-slice.ts` exports `createSettingsSlice` (a Zustand `StateCreator`), `SettingsSlice`, and the selectors `selectSettings`, `selectCalmModeSetting`, `selectMuted`. Combine it in `store.ts`:

```ts
create<GameState>()((...a) => ({ ...createSceneSlice(...a), ...createSettingsSlice(...a) }));
```

## Stubs to replace when S6–S8 land

| Marker | File | Replace with |
|---|---|---|
| `TODO(S8)` | `app/screens.ts` | Import `Mode` from the scene slice instead of the local `MODES` list |
| `TODO(S8)` | `app/App.tsx` | Read `mode` from the store. Remove the dev-only `?mode=` param |
| `TODO(S8)` | `world/core/use-calm-mode.ts` | `useGameStore(selectCalmModeSetting)` instead of the `false` constant |
| `TODO(S7)` | `features/ghost-view/placeholder-scene.ts` | Load characters from `mock-scene.json` via the store. Person A does this in A2 |

Placeholders that Person A replaces later: `TODO(A1)` title specimen, `TODO(A2)` ghost view, camera and hover state, `TODO(A5)` the real set and `.glb` loading with a self-hosted Draco decoder.

## Open items for you to decide

1. **`resolvePerception` signature.** The possession spec has `(scene, characterId, progress)`, but `perspective-system.md` has `(scene, characterId)`. Please settle it when you write the `PerceptionLayers` type in S6.
2. **Character facing.** The schema has `position` but no facing or rotation. Ghost view needs one so mannequins don't all face the same way. Using `belief.lookAt` would break the leak rule (rendering must not read belief data). Suggestion: add `character.rotationY` (radians), or a `facing: [x, y, z]` point, to the schema. The placeholder uses a local `rotationY` for now.
3. **GSAP vs drei easing.** Deferred to A3 (possession transition). `motion.ts` exports the bezier points so either can use them.

## Known gaps

- **Frame rate not measured on target hardware.** The test room uses 60 draw calls against a budget of 150 (dev readout at `?mode=ghost`). The ≥ 50 fps check on an integrated-GPU laptop is still to do (possession spec task 12).
- **Hover glow** is verified only in code and screenshots, not yet with a real mouse.
- **Production bundle:** 296 KB gzipped JS (budget 400 KB). Vite warns about the chunk size; code splitting is part of the A7 performance pass.
- **No Playwright yet.** The smoke test is part of your S9 / CI work.
