# AGENTS.md: Rules for every coding agent and every human

This file is the **single source of truth for how code is written in POSSESSED**. Two people build different features in parallel, often with AI agents (Kiro, Claude Code, Cursor, Copilot). If every agent follows this file, the app looks and behaves like one product, not two.

> **Agents:** read this whole file before writing code. If a rule here conflicts with your habits or defaults, this file wins. If a rule here conflicts with a doc in `docs/`, this file wins for code; flag the conflict in your reply.

---

## 1. Project in 30 seconds

POSSESSED is a browser-based Halloween perspective-taking experience. The player is a ghost who **possesses** characters in a frozen scene; the world re-renders through each character's perception. The player collects **evidence**, uses it to **expose assumptions** in the **Grimoire**, and the **curse lifts**.

- Product rules: [.kiro/steering/product.md](.kiro/steering/product.md)
- Glossary (use these exact words in code and copy): [docs/00-overview/glossary.md](docs/00-overview/glossary.md)
- Data model / scene schema: [docs/04-architecture/data-model.md](docs/04-architecture/data-model.md)
- Who owns what: [docs/05-team/work-split.md](docs/05-team/work-split.md)

Stack: TypeScript (strict) · pnpm workspaces · Vite · React 18 · React Three Fiber + drei · pmndrs postprocessing · Zustand · Zod · Howler.js · GSAP · Vitest · Playwright · static site + one serverless function (hosting not decided yet) · OpenRouter (`deepseek/deepseek-v4.1-flash-1017`, ADR-0005), Claude API (`claude-sonnet-5-5`) as a fallback.

**Do not add any other library** (no Tailwind, no MUI/Chakra/shadcn, no styled-components, no Framer Motion, no Redux, no axios) without an ADR in `docs/decisions/`.

---

## 2. Ownership: who may change what

The work is split **by feature**. Each feature folder has one owner. Shared areas need both people to approve.

| Path | Owner | Notes |
|---|---|---|
| `apps/web/src/features/title/` | A | F8 |
| `apps/web/src/features/ghost-view/` | A | F1 |
| `apps/web/src/features/possession/` | A | F2 |
| `apps/web/src/features/perception/` | A | F3 |
| `apps/web/src/features/audio/` | A | F12 |
| `apps/web/src/features/inspect/` | B | F4 |
| `apps/web/src/features/grimoire/` | B | F5 |
| `apps/web/src/features/curse-lifted/` | B | F6 (cinematic + reflection screen) |
| `apps/web/src/features/your-story/` | B | F9 UI |
| `apps/web/src/engine/perception.ts` | A | |
| `apps/web/src/engine/evidence.ts`, `exposure.ts`, `curse.ts` | B | |
| `apps/web/src/state/slices/possession-slice.ts`, `settings-slice.ts` | A | |
| `apps/web/src/state/slices/scene-slice.ts`, `evidence-slice.ts` | B | |
| `services/scene-ai/` | B | |
| `apps/web/public/scenes/scene-01-*.json` | A + B | A: `characters[].belief` + asset keys. B: evidence, assumptions, curse, timeline, reflection |
| `apps/web/public/scenes/scene-02-*.json` | B | F10 Scene 2 |
| **`apps/web/src/design-system/`** | **Shared** | label `ui-kit`, both approve |
| **`apps/web/src/world/core/`** | **Shared** | label `ui-kit`, both approve |
| **`apps/web/src/state/store.ts`**, `engine/scene-loader.ts` | **Shared** | label `ui-kit`, both approve |
| **`packages/scene-schema/`** | **Shared** | label `contract`, both approve, version bump |
| **`AGENTS.md`** | **Shared** | both approve |

**Rules for agents:**
- Only edit files inside the feature you were asked to work on, plus its tests.
- Never edit another feature's folder. Import only from its `index.ts`.
- If you need a new primitive, token, 3D helper or store field in a **shared** area, make that change as a **separate, minimal commit** and say clearly in your reply: "This touches a shared area (`ui-kit`/`contract`) and needs both approvals."
- Never copy a shared component into a feature folder to tweak it. Extend the shared one with a prop or variant instead.

---

## 3. Folder structure (exact)

Create files only in these places. If a folder does not exist yet, create it **here**, do not invent an alternative location.

```
apps/web/
├── public/
│   ├── scenes/                 scene-01-the-empty-chair.json, scene-02-the-group-project.json, mock-scene.json
│   ├── models/                 <asset-key>.glb  (Draco-compressed)
│   └── audio/                  <asset-key>.ogg / .mp3
└── src/
    ├── main.tsx                Mounts <App />. Nothing else.
    ├── app/
    │   ├── App.tsx             Picks the screen for the current `mode`. No feature logic.
    │   └── screens.ts          mode → screen component map (see §7)
    ├── design-system/          SHARED. All DOM visuals come from here.
    │   ├── tokens.css          colours, fonts, spacing, radii, z-index, motion (CSS variables)
    │   ├── global.css          reset, font-face, body defaults, focus ring
    │   ├── motion.ts           durations + easings as TS constants (same values as tokens.css)
    │   ├── components/         Button, IconButton, Panel, Card, Overlay, Heading, Text, Kbd,
    │   │                       Toggle, Toast, Tooltip, ScreenShell, Hud, VisuallyHidden
    │   ├── icons/              One SVG React component per icon
    │   ├── fonts/              Self-hosted woff2 (latin subset) + OFL.txt. No font CDN.
    │   └── index.ts            Public exports. Features import ONLY from here.
    ├── world/
    │   └── core/               SHARED. SceneCanvas (+ SceneContent), asset-registry.ts, Asset,
    │                           placeholder-assets.tsx, poses.ts, RoomLoader, CharacterFigure,
    │                           EffectsBudget (+ effects-budget.ts), materials.ts, use-calm-mode.ts,
    │                           index.ts
    ├── engine/                 Pure TypeScript. No React, no Three.js, no DOM, no fetch.
    │   ├── scene-loader.ts     SHARED
    │   ├── perception.ts       A
    │   ├── evidence.ts         B
    │   ├── exposure.ts         B
    │   ├── curse.ts            B
    │   └── *.test.ts
    ├── state/
    │   ├── store.ts            SHARED. Combines slices. The ONLY Zustand store.
    │   ├── selectors.ts        SHARED. Reusable selectors.
    │   └── slices/             scene-slice.ts, possession-slice.ts, evidence-slice.ts, settings-slice.ts
    └── features/
        └── <feature-name>/     One folder per feature (see §5)
```

---

## 4. Visual system (the part that keeps both frontends identical)

Art direction: **"Haunted Still Life"**. Elegant, still, candle-lit, misty. Never gory, never jump-scary. Full guide: [docs/03-design/visual-language.md](docs/03-design/visual-language.md).

### 4.1 Tokens (defined once in `design-system/tokens.css`)

**Never write a raw hex colour, px font size, shadow, duration or z-index in a feature.** Always `var(--token)` in CSS or `motion.*` in TS. Allowed exception: GLSL shader code, which must read colours from `world/core/materials.ts`.

```css
:root {
  /* Colour */
  --void: #0B0A10;        /* background, deep shadow */
  --void-raised: #15131D; /* panels, cards on void */
  --mist: #8D8A99;        /* secondary text, ghost-view tint, borders */
  --bone: #E9E4D8;        /* primary text */
  --candle: #F2A541;      /* interactable glow, primary action */
  --ecto: #7FE0C4;        /* ghost, focus ring, accents */
  --curse: #9B2D4A;       /* cracks, unexposed assumptions, destructive */
  --truth: #F7F1E1;       /* curse-lifted light, exposed assumptions */

  /* Emotion tints (colour grade only, 10–20% strength) */
  --emotion-hurt: #4A6FA5;  --emotion-distracted: #7A8B74; --emotion-happy: #E8B04B;
  --emotion-uneasy: #6B5B95; --emotion-defensive: #A0522D; --emotion-anxious: #5F9EA0;

  /* Type */
  --font-title: "Cinzel Decorative", serif;   /* title screen + scene names ONLY */
  --font-ui: "Inter", system-ui, sans-serif;  /* all readable UI text */
  --font-ghost: "Caveat", cursive;            /* assumptions / ghost text ONLY */
  --font-evidence: "IBM Plex Mono", monospace;/* evidence cards ONLY */
  --text-sm: 0.875rem;  /* captions, hints (never body) */
  --text-md: 1rem;      /* body, minimum for readable text */
  --text-lg: 1.25rem;   --text-xl: 1.75rem;  --text-2xl: 2.5rem;  --text-hero: 4rem;

  /* Space (4 px grid) */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-6: 24px; --space-8: 32px; --space-12: 48px; --space-16: 64px;

  /* Shape */
  --radius-sm: 4px; --radius-md: 8px; --radius-lg: 16px; --radius-full: 999px;
  --border-faint: 1px solid color-mix(in srgb, var(--mist) 30%, transparent);
  --glow-candle: 0 0 24px color-mix(in srgb, var(--candle) 45%, transparent);
  --glow-ecto: 0 0 24px color-mix(in srgb, var(--ecto) 45%, transparent);
  --panel-bg: color-mix(in srgb, var(--void-raised) 88%, transparent);
  --panel-blur: blur(8px);

  /* Layers (z-index). Use these names only. */
  --z-canvas: 0; --z-ghost-text-fallback: 10; --z-hud: 20; --z-screen: 30;
  --z-overlay: 40; --z-toast: 50; --z-tutorial: 60;

  /* Motion */
  --dur-hover: 250ms; --dur-ui: 300ms; --dur-crossfade: 600ms; --dur-shatter: 800ms;
  --dur-leave: 1200ms; --dur-possess: 1800ms; --dur-curse-flood: 3000ms;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
}
```

### 4.2 Components

- **Use design-system primitives for every DOM element that has a visual style.** Buttons are always `<Button>`/`<IconButton>`, any boxed surface is `<Panel>` or `<Card>`, every modal/fullscreen layer is `<Overlay>`, every full screen is wrapped in `<ScreenShell>`.
- **Button variants (only these):** `primary` (candle glow, one per screen), `secondary` (bone outline), `ghost` (text only, ecto on hover), `danger` (curse). Sizes: `md` (default), `lg` (title screen only).
- **Card variants:** `evidence` (Plex Mono, found-document feel), `assumption` (Caveat, curse border; `exposed` state uses truth colour + crack), `character` (hover card).
- Text over the 3D canvas **always** sits on a `<Panel>` (readable-first rule).
- Icons only from `design-system/icons/`. Stroke 1.5 px, 24 px box, `currentColor`.
- Copy: sentence case, short, calm, second person ("Click a person to possess them."). Use glossary terms exactly. No exclamation marks, no "Oops!".

### 4.3 Motion

- Durations/easings only from `motion.ts` / tokens.
- **Every animation must have a calm-mode branch.** Check `useCalmMode()` (true if `settings.calmMode` or `prefers-reduced-motion`). Calm mode replaces camera moves with a `--dur-crossfade` fade, stops particle/fog animation, and replaces shatter with fade + crack outline.
- Nothing flashes more than 3 times per second.
- Shatter fragments drift **upward**. Nothing ever "jumps" at the player.

### 4.4 Layout and HUD

- Desktop first, must not break at 375 px width.
- The HUD is **one shared component** `<Hud>` with named slots. Features render into a slot, never position themselves freely:

| Slot | Position | Used by |
|---|---|---|
| `topLeft` | Scene title, possessed character name + emotion | possession |
| `topRight` | Mute, calm mode, help | audio, settings |
| `bottomLeft` | Inner thought, captions, ghost-text fallback | perception |
| `bottomCenter` | Contextual prompt ("Inspect", "Leave body (Esc)") | possession, inspect |
| `bottomRight` | Grimoire button + evidence count | grimoire |

```tsx
<HudSlot name="bottomRight"><GrimoireButton /></HudSlot>
```

---

## 5. Feature folder template

Every feature has exactly this shape. Leave out folders you do not need, but do not add others.

```
features/<feature-name>/
├── index.ts                 Public API. The ONLY file other features may import.
├── <FeatureName>Screen.tsx  If the feature owns a full screen (registered in app/screens.ts)
├── components/              DOM components (PascalCase.tsx + PascalCase.module.css)
├── world/                   R3F components and effects for this feature
├── hooks/                   use-<thing>.ts
├── copy.ts                  All user-facing strings for this feature
└── <feature-name>.test.tsx  Component tests (Vitest + Testing Library)
```

### Component skeleton (copy this)

```tsx
// features/grimoire/components/EvidenceList.tsx
import { Card, Text } from "@/design-system";
import { useGameStore } from "@/state/store";
import { selectCollectedEvidence } from "@/state/selectors";
import { copy } from "../copy";
import styles from "./EvidenceList.module.css";

type EvidenceListProps = {
  onSelect: (evidenceId: string) => void;
};

export function EvidenceList({ onSelect }: EvidenceListProps) {
  const evidence = useGameStore(selectCollectedEvidence);

  if (evidence.length === 0) {
    return <Text tone="muted">{copy.emptyEvidence}</Text>;
  }

  return (
    <ul className={styles.list} aria-label={copy.evidenceListLabel}>
      {evidence.map((item) => (
        <li key={item.id}>
          <Card variant="evidence" title={item.title} onClick={() => onSelect(item.id)}>
            {item.text}
          </Card>
        </li>
      ))}
    </ul>
  );
}
```

```css
/* EvidenceList.module.css: tokens only */
.list { display: grid; gap: var(--space-3); padding: 0; margin: 0; list-style: none; }
```

**Code style:**
- Function components, **named exports**, no default exports (except where Vite requires it).
- Props type is `<Component>Props`, declared above the component.
- Styling is **CSS Modules + tokens**. No inline `style={{}}` except for values computed at runtime (positions, progress).
- Files `kebab-case.ts` for non-components, `PascalCase.tsx` for components, hooks `use-thing.ts` exporting `useThing`.
- Path alias `@/` = `apps/web/src/`.
- No `any`. No `// @ts-ignore`. No `console.log` left in commits.

---

## 6. 3D rules

- There is **one** `<SceneCanvas>` (in `world/core`) mounted by `App.tsx`. Features add 3D children through it with `<SceneContent>…</SceneContent>`; they never create their own `<Canvas>`.
- Load models only via `asset-registry.ts` keys (`<Asset assetKey="mannequin-f-coat" />` or `useAsset(key)`). Never hardcode `/models/...` paths in a feature. Unknown keys render a curse-coloured fallback box and warn once.
- Postprocessing effects register with `EffectsBudget`: `useEffectSlot(id, priority, element)`, where `priority` is `"fog" | "focus" | "ghost-text" | "emotion-grade" | "other"`. At most 4 active; priority fog > focus > ghost text > emotion grade > other. Pass a memoised `element`.
- Materials and shader colours come from `world/core/materials.ts`, which reads the same hex values as `tokens.css`.
- **Rendering reads `PerceptionLayers` only.** Never read `character.belief` or `evidence.visibleTo` from rendering code. (Leak rule. A Kiro hook checks this.)
- Fog hides, it does not delete: never unmount objects that are in a blind spot.
- Performance: < 150 draw calls, ≥ 50 fps on an integrated GPU. Use instancing for repeated props.

---

## 7. State and screens

- One Zustand store in `state/store.ts`, built from slices. Never create a second store or keep game state in `useState`/context.
- Read with selectors (`useGameStore(selectX)`), never `useGameStore()` with no selector.
- Change state only through slice actions. Action names are verbs from the glossary: `requestPossession`, `leaveBody`, `inspect`, `collectEvidence`, `challenge`, `liftCurse`, `setCalmMode`.
- Slice actions call the pure functions in `engine/`; they never contain game rules themselves.
- `mode` is the only router. Allowed transitions (enforced in `scene-slice.ts`):

```
title → ghost
ghost ↔ possessed
ghost | possessed → grimoire → (back to previous)
grimoire → curse-lifted → reflection → title | ghost(next scene)
title → your-story-input → ghost | title (back)
```

- `app/screens.ts` maps `mode` → screen component. Each feature registers its screen there with one line.

---

## 8. Engine rules (`apps/web/src/engine`)

- Pure TypeScript functions. No React, Three.js, DOM, `window`, `fetch`, `Date.now()` or randomness without an injected seed.
- Input is a validated `Scene` from `@possessed/scene-schema`; never accept unvalidated JSON.
- Every rule in `data-model.md` has a Vitest test. Every new function has tests in `<file>.test.ts` next to it.

---

## 9. Server rules (`services/scene-ai`)

- One endpoint: `POST /api/generate-scene`. Validate the request body with Zod.
- Safety screen runs **before** the generation call. Sensitive topics return the support response, not a scene.
- Every AI response goes through `validateScene()`; one repair retry, then a friendly error.
- `OPENROUTER_API_KEY` (or the fallback `ANTHROPIC_API_KEY`) only from env. Never log user input in full.

---

## 10. Accessibility (required for every UI change)

- Every interactive element is reachable with `Tab`, has a visible focus ring (ecto), and an accessible name.
- Global keys (registered once in `app/`, never re-bound by a feature): `Tab` cycle, `Enter` possess/inspect, `Esc` leave body / close overlay, `G` Grimoire, `M` mute.
- Drag interactions always have a click/keyboard alternative.
- Body text ≥ `--text-md`, contrast ≥ 4.5:1. Ghost text in 3D always has a HUD text fallback.
- All speech and important sounds have captions. The game is fully playable muted.

---

## 11. Before you say "done" (agent checklist)

- [ ] Only touched my feature folder (+ tests). Shared-area changes are separate and called out.
- [ ] No raw hex / px font size / duration / z-index in feature code. Primitives from `@/design-system` used.
- [ ] Calm-mode branch for every animation.
- [ ] Keyboard and screen-reader path works.
- [ ] Rendering reads `PerceptionLayers`, not belief data.
- [ ] `pnpm lint && pnpm typecheck && pnpm test` pass.
- [ ] Related `.kiro/specs/*/tasks.md` items ticked.
- [ ] Commit uses Conventional Commits with the feature as scope: `feat(grimoire): add non-drag challenge flow`.

## 12. Never

- Never add a UI library, CSS framework or second state library.
- Never create a second `<Canvas>`, a second store or a private copy of a design-system component.
- Never write gore, jump scares, flashing > 3 Hz, or text that judges real people.
- Never make perspectives differ by identity or disability (ADR-0003). Only by information and assumptions.
- Never commit secrets or `.env`.
