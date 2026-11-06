# ADR-0004: AI-generated scenes are schema-validated and safety-screened

- **Status:** Accepted
- **Date:** 2026-11-07
- **Deciders:** Person A, Person B

## Context
Your Story mode turns a user's real situation into a scene. Risks:
1. The LLM returns malformed or inconsistent data that breaks the renderer.
2. The user describes something serious (abuse, self-harm, violence) where a game is an inappropriate response.
3. The output presents imagined perspectives as facts about real people.

## Decision
1. **Validation:** Every response is parsed with the same Zod schema and validator rules as Story scenes. On failure, retry once with the validation errors included in the prompt. On a second failure, show a friendly error and keep the user's text.
2. **Constrained output:** The AI picks `roomTemplate`, `modelKey` and `pose` only from fixed lists sent in the prompt. It never invents asset keys.
3. **Safety:** A screening step runs before generation. Sensitive topics get a supportive message and links to help resources instead of a scene.
4. **Framing:** Generated scenes are labelled *"Possible perspectives, imagined by AI"*. Reflection text is phrased as questions ("Could Sam have missed…?"), not conclusions.
5. **Privacy:** User text is not stored server-side and not logged beyond basic error metrics.

## Consequences
- ✅ The renderer never sees invalid data.
- ✅ Responsible handling of sensitive input, which judges notice.
- ❌ Extra latency from validation and occasional retries. Shown as a themed loading state.
