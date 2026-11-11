// Turns an engine Hint into a sentence. Hint wording lives in the UI, not in the engine.
import type { Scene } from "@possessed/scene-schema";
import type { Hint } from "@/engine/exposure";
import { copy } from "../copy";

export function hintText(scene: Scene, hint: Hint): string {
  const nameOf = (id: string) => scene.characters.find((c) => c.id === id)?.name ?? id;
  switch (hint.kind) {
    case "visit-character":
      return copy.hintVisit(nameOf(hint.characterId));
    case "find-evidence": {
      const label = scene.objects.find((o) => o.id === hint.objectId)?.label ?? hint.objectId;
      return copy.hintFind(nameOf(hint.characterId), label.toLowerCase());
    }
    case "try-challenge":
      return copy.hintTry;
  }
}
