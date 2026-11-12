// Assembles the prompts. The markdown and JSON files are read from disk next to this file.
import { readFileSync } from "node:fs";
import {
  ICON_KEYS,
  MODEL_KEYS,
  OBJECT_ASSET_KEYS,
  POSES,
  ROOM_TEMPLATES,
} from "@possessed/scene-schema";
import type { SceneRequest } from "../types";

function readPromptFile(name: string): string {
  return readFileSync(new URL(`./${name}`, import.meta.url), "utf8");
}

/** The few-shot example as parsed JSON (tests check that it passes validateScene). */
export function loadFewShotExample(): unknown {
  return JSON.parse(readPromptFile("few-shot-empty-chair.json"));
}

const list = (keys: readonly string[]) => keys.map((key) => `"${key}"`).join(", ");

/** System prompt with the asset registry and the few-shot example filled in. */
export function buildSystemPrompt(): string {
  const example = JSON.stringify(loadFewShotExample(), null, 2);
  return readPromptFile("system.md")
    .replace("{{ROOM_TEMPLATES}}", list(ROOM_TEMPLATES))
    .replace("{{MODEL_KEYS}}", list(MODEL_KEYS))
    .replace("{{POSES}}", list(POSES))
    .replace("{{OBJECT_ASSET_KEYS}}", list(OBJECT_ASSET_KEYS))
    .replace("{{ICON_KEYS}}", list(ICON_KEYS))
    .replace("{{EXAMPLE}}", () => example);
}

/** The user turn: the story and the people's names, fenced as data. */
export function buildUserPrompt(request: SceneRequest): string {
  return [
    "Write a scene for this misunderstanding.",
    "",
    `People (use exactly these names): ${request.people.join(", ")}`,
    "",
    "<story>",
    request.description,
    "</story>",
  ].join("\n");
}

/** The retry instruction with the validation problems filled in. `errors` is one issue per line. */
export function buildRepairPrompt(errors: string): string {
  return readPromptFile("repair.md").replace("{{ERRORS}}", () => errors);
}
