// Calls POST /api/generate-scene and turns the answer into app state.
// The returned scene is validated again in the browser before use (AGENTS.md: all scene data
// passes validateScene). The user's text is never cleared here (Req 1.3).
import { useCallback, useState } from "react";
import { SceneLoadError, loadScene } from "@/engine/scene-loader";
import { useGameStore } from "@/state/store";
import { copy } from "../copy";
import { toRequestBody, type StoryDraft } from "../story-form";

export type SupportResource = { label: string; url: string };

export type GenerateState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "support"; message: string; resources: SupportResource[] }
  | { status: "error"; message: string };

type ServiceBody =
  | { type: "scene"; scene: unknown }
  | { type: "support"; message: string; resources: SupportResource[] }
  | { type: "error"; message: string };

/** The local scene-ai dev server. Production builds call their own origin (/api/generate-scene). */
const DEV_URL = "http://localhost:8787";

export function serviceUrl(): string {
  const base = import.meta.env.VITE_SCENE_AI_URL ?? (import.meta.env.DEV ? DEV_URL : "");
  return `${base.replace(/\/$/, "")}/api/generate-scene`;
}

function isServiceBody(value: unknown): value is ServiceBody {
  if (typeof value !== "object" || value === null || !("type" in value)) return false;
  const type = (value as { type: unknown }).type;
  return type === "scene" || type === "support" || type === "error";
}

// Calling a detached `fetch` throws "Illegal invocation" in some browsers, so wrap it.
const browserFetch: typeof fetch = (input, init) => fetch(input, init);

export function useGenerateScene(fetchImpl: typeof fetch = browserFetch) {
  const setScene = useGameStore((s) => s.setScene);
  const setMode = useGameStore((s) => s.setMode);
  const [state, setState] = useState<GenerateState>({ status: "idle" });

  const generate = useCallback(
    async (draft: StoryDraft) => {
      setState({ status: "loading" });
      let body: unknown;
      try {
        const response = await fetchImpl(serviceUrl(), {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(toRequestBody(draft)),
        });
        body = await response.json();
      } catch {
        setState({ status: "error", message: copy.networkError });
        return;
      }

      if (!isServiceBody(body)) {
        setState({ status: "error", message: copy.networkError });
        return;
      }
      if (body.type === "support") {
        setState({ status: "support", message: body.message, resources: body.resources });
        return;
      }
      if (body.type === "error") {
        setState({ status: "error", message: body.message });
        return;
      }
      try {
        const scene = loadScene(body.scene);
        setScene(scene);
        setMode("ghost");
        setState({ status: "idle" });
      } catch (error) {
        setState({ status: "error", message: error instanceof SceneLoadError ? copy.invalidScene : copy.networkError });
      }
    },
    [fetchImpl, setMode, setScene],
  );

  const reset = useCallback(() => setState({ status: "idle" }), []);

  return { state, generate, reset };
}
