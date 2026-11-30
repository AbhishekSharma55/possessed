# Devpost submission draft

Copy each section into the Devpost form. Replace every `TODO` before submitting.

- **Category:** Costume Contest
- **Live URL:** TODO (Vercel deployment)
- **Video:** TODO (YouTube, public, ≤ 3:00)
- **Repository:** https://github.com/MuskanVerma24/possessed (make it public first)

## Tagline

You can only understand someone by becoming them.

## Inspiration

Most fights between friends don't start with anything anyone did. They start with what someone *assumed* about it. We wanted a Halloween game where the spooky part is the point: possession is literally the act of seeing the world through someone else's eyes.

## What it does

You are a ghost in a frozen moment where a misunderstanding just happened, for example a birthday party at 11:47 PM where Maya is walking out and nobody knows why.

- **Drift** through a candle-lit room as a ghost (WASD or arrow keys, drag to turn) and move close to a person to **possess** them.
- Inside them, the world re-renders through **their perception**. What they didn't notice is lost in fog, what held their attention is sharp, their emotion tints the room, and their assumptions float as ghost text.
- **Look around inside their head.** A clue glows only when you look straight at it, and only this person could notice it.
- **Piece together the overheard sentence.** Each person heard different words of the same line. Possess them all and it reads "Honestly, Aunty… it's better if she doesn't come next time." He meant the aunt.
- Use the evidence in the **Grimoire** to expose each assumption. When the key ones shatter, the **curse lifts**: colour floods back, the true timeline replays, and a reflection explains how each assumption formed.
- **Your Story mode:** describe a real misunderstanding and the AI builds a scene of *possible perspectives, imagined by AI*. Sensitive topics get a caring support message instead of a game.

There is no fail state, no jump scares and nothing that flashes. Perspectives differ only by what people knew and assumed, never by who they are.

## How we built it

- **React + TypeScript + Vite**, **React Three Fiber** for the 3D scene, **Zustand** for one store, **Zod** for the scene schema.
- Every room, prop and figure is **built in code** and merged per material to keep draw calls low. Textures (oak boards, tiles, plaster, rugs, window views) are painted on a canvas at runtime, so there are no 3D or texture downloads. All sound is synthesised with the Web Audio API.
- A **filmed camera finish**: static soft shadows, a baked reflection environment, bloom on flames and windows, ACES tone mapping, vignette and grain. An **adaptive quality** system steps down when the GPU can't keep up.
- A shared **scene schema** (schema 1.1.0) with semantic validation rules, for example that every assumption is exposable and at least one needs two perspectives. The validator runs on every handcrafted and every AI-generated scene.
- The engine is pure TypeScript and unit-tested. The renderer reads only `PerceptionLayers`, so evidence can never leak to the wrong character.
- **Your Story mode** is one serverless function: request validation, rate limit, keyword and model safety screens, generation through **OpenRouter (DeepSeek V4.1 Flash)**, `validateScene()` and one repair retry.
- About 750 unit tests, plus a Playwright smoke test on the production build in CI.

## How we used Kiro

TODO: trim to the strongest examples. Source: [kiro-usage-log.md](kiro-usage-log.md).

- **Specs:** every feature (possession experience, evidence and curse, Your Story mode, scene schema) went from requirements to design to tasks in `.kiro/specs/`. Issue #20's three gameplay changes were added as new requirements (Req 5–7) before building, and the tasks were ticked as they landed.
- **Steering:** `product.md`, `tech.md`, `structure.md`, `visual-language.md` and the shared `AGENTS.md` kept the look, the tokens and the rules (leak rule, calm mode, no new libraries) consistent across every change.
- **Hooks:**
  - **Evidence leak check** runs on every scene or world file save.
  - **Validate scene on save** runs the schema validator on scene JSON.
  - **Schema/doc sync** fired when we added `overheardLines` and listed exactly which parts of `data-model.md` were out of date, so the contract doc was updated in the same change.
  - **Reduced-motion guard** checks every animation has a calm-mode branch.
- **Vibe coding:** realistic rooms, the royal UI, ghost drift and the performance work were iterated live with screenshots and in-page profiling.

## Challenges

- **Performance on integrated GPUs.** Profiling showed the backdrop blur behind the HUD panels cost more than the whole 3D scene. We removed it, made the shadow map static and added adaptive quality tiers.
- **Making possession a game, not a menu.** Clues are now found by looking, and the overheard sentence turns "combine perspectives" into something the player does.
- **Safety for real stories:** the safety screen fails closed, so if it can't run, nothing is generated.

## What we learned

The most convincing horror is quiet. Stillness, fog and half-heard words did more than any monster could.

## What's next

More Story scenes, real rigged characters, and a gentle hearing mix where unnoticed sounds are muffled.

## Built with

TypeScript · React · Vite · Three.js · React Three Fiber · drei · postprocessing · Zustand · Zod · Web Audio API · OpenRouter · DeepSeek · Vitest · Playwright · Vercel · Kiro
