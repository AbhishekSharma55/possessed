// Shared engine entry point: turns untrusted JSON into a validated Scene or throws SceneLoadError.
import { formatErrors, validateScene, type Scene, type ValidationError } from "@possessed/scene-schema";

export class SceneLoadError extends Error {
  readonly errors: ValidationError[];

  constructor(errors: ValidationError[]) {
    super(`Scene failed validation:\n${formatErrors(errors)}`);
    this.name = "SceneLoadError";
    this.errors = errors;
  }
}

export function loadScene(json: unknown): Scene {
  const result = validateScene(json);
  if (!result.ok) {
    throw new SceneLoadError(result.errors);
  }
  return result.scene;
}
