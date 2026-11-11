// Test-only helpers: a scripted fake Claude client and sample requests. Not imported by app code.
import type { Scene } from "@possessed/scene-schema";
import type { ClaudeClient, ClaudeMessage, ClaudePurpose, SceneRequest } from "./types";
import { loadFewShotExample } from "./prompts/build-prompt";

export type Scripted = string | Error;

export type Call = { system: string; messages: readonly ClaudeMessage[]; purpose: ClaudePurpose };

export type FakeClaude = ClaudeClient & { calls: Call[]; callsFor(purpose: ClaudePurpose): Call[] };

/** Each purpose has its own queue of replies. A string is returned, an Error is thrown. */
export function fakeClaude(script: { classify?: Scripted[]; generate?: Scripted[] }): FakeClaude {
  const queues: Record<ClaudePurpose, Scripted[]> = {
    classify: [...(script.classify ?? [])],
    generate: [...(script.generate ?? [])],
  };
  const calls: Call[] = [];
  return {
    calls,
    callsFor: (purpose) => calls.filter((call) => call.purpose === purpose),
    complete(system, messages, purpose) {
      calls.push({ system, messages, purpose });
      const next = queues[purpose].shift();
      if (next === undefined) {
        return Promise.reject(new Error(`fakeClaude: no scripted ${purpose} reply left`));
      }
      return next instanceof Error ? Promise.reject(next) : Promise.resolve(next);
    },
  };
}

export const OK_VERDICT = '{"verdict":"ok"}';
export const SUPPORT_VERDICT = '{"verdict":"support"}';

export const SAMPLE_REQUEST: SceneRequest = {
  description:
    "At my friend's birthday dinner, I overheard half of a phone call and left without saying goodbye. Now nobody is talking to me.",
  people: ["Maya", "Arjun", "Kabir"],
};

/** A valid generated scene for SAMPLE_REQUEST (the few-shot example already passes validation). */
export function validSceneObject(): Record<string, unknown> {
  return loadFewShotExample() as Record<string, unknown>;
}

export function validSceneJson(): string {
  return JSON.stringify(validSceneObject());
}

/** The valid scene with a change applied by `edit` (works on a deep copy). */
export function sceneWith(edit: (scene: Scene) => void): string {
  const copy = JSON.parse(validSceneJson()) as Scene;
  edit(copy);
  return JSON.stringify(copy);
}
