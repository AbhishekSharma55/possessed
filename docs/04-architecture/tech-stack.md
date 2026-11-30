# Tech Stack

| Layer | Choice | Why | Alternatives considered |
|---|---|---|---|
| Language | **TypeScript** | One language across frontend, engine and service. Shared types with the schema. | — |
| Build tool | **Vite** | Fast dev server and simple static build | Next.js (more than we need) |
| UI | **React 18** | Both team members know it, and it is required by React Three Fiber | Svelte + Threlte |
| 3D | **React Three Fiber + drei** | Declarative Three.js with a large set of helpers (cameras, text, loaders) | Raw Three.js, Babylon.js |
| Effects | **postprocessing** (pmndrs) + custom GLSL | Efficient bloom, depth of field, vignette and colour grade passes | Hand-written passes only |
| 3D text | **troika-three-text** (via drei `<Text>`) | Crisp ghost text in 3D | Canvas textures |
| State | **Zustand** | Tiny, works inside and outside React, plays well with R3F | Redux, Jotai |
| Schema | **Zod** | Runtime validation of AI output with TypeScript types derived from one source | JSON Schema + Ajv |
| Audio | **Howler.js** + Web Audio low-pass filter | Simple playback with filtering for the "muffled" effect | Tone.js |
| Animation | **GSAP** or drei/three easing (decide in week 1) | Precise control of the possession timeline | Framer Motion (DOM only) |
| AI | **OpenRouter** (`deepseek/deepseek-v4.1-flash-1017`) with JSON mode; **Claude API** (`claude-sonnet-5-5`) as a fallback | Low cost per scene, JSON mode and a reasoning-effort switch; the key we have. See ADR-0005. | Claude only (no key) |
| Server | **One serverless function** (provider decided with hosting) | Small, zero ops | — |
| Hosting | **Vercel** (Build Output API v3: static site + one bundled Node function) | Serves the static build and `/api/generate-scene` from one origin, so no CORS; free tier is enough | Netlify, Cloudflare Pages |
| Monorepo | **pnpm workspaces** | Shares `scene-schema` between web and service | Turborepo (overkill) |
| Testing | **Vitest** (engine, schema), **Playwright** (one smoke test) | Fast unit tests for logic. One end-to-end test that the scene loads. | Jest |
| Lint / format | ESLint + Prettier | Consistent code across two people | — |
| 3D assets | Blender → glTF (`.glb`), Draco-compressed | Small downloads | FBX |

## Performance budget

| Item | Budget |
|---|---|
| Initial JS (gzipped) | < 400 KB |
| Scene 1 assets | < 8 MB total |
| Draw calls in the scene | < 150 |
| Target frame rate | 60 fps on a discrete GPU, ≥ 50 fps on an integrated GPU |

## Browser support

Latest Chrome, Edge and Firefox on desktop (WebGL 2). Safari is best-effort. Mobile must load and be navigable but is not optimised.
