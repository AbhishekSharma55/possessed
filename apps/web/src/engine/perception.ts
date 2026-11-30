// The perception resolver: a character's belief state → PerceptionLayers (docs/03-design/perspective-system.md).
// Owned by Person A. Kept because Person B's inspect reads PerceptionLayers.inspectables. Pure function.
import type { PerceptionLayers, Scene } from "@possessed/scene-schema";
import type { Progress } from "./progress";

/**
 * Which way each character's figure faces, as a yaw in radians around +Y (0 faces +Z).
 * Derived from where the character was looking (`belief.lookAt`), so ghost view can
 * turn the mannequins without the renderer ever reading belief data. It reveals only
 * a head direction, never what the character saw, heard or assumed.
 */
export function characterFacing(scene: Scene): Record<string, number> {
  const facing: Record<string, number> = {};
  for (const character of scene.characters) {
    const [x, , z] = character.position;
    const [lookX, , lookZ] = character.belief.lookAt;
    const dx = lookX - x;
    const dz = lookZ - z;
    facing[character.id] = dx === 0 && dz === 0 ? 0 : Math.atan2(dx, dz);
  }
  return facing;
}

/**
 * Where a character's eyes are and what they look at: the `viewpoint` part of their
 * PerceptionLayers. The possession dive needs it before possession happens. It reveals
 * only a camera placement, never what the character saw, heard or assumed.
 */
export function characterViewpoint(
  scene: Scene,
  characterId: string,
): PerceptionLayers["viewpoint"] {
  const character = scene.characters.find((c) => c.id === characterId);
  if (character === undefined) {
    throw new Error(
      `characterViewpoint: character "${characterId}" does not exist in scene "${scene.id}"`,
    );
  }
  return {
    position: character.position,
    eyeHeight: character.belief.eyeHeight,
    lookAt: character.belief.lookAt,
  };
}

export function resolvePerception(
  scene: Scene,
  characterId: string,
  progress: Progress,
): PerceptionLayers {
  const character = scene.characters.find((c) => c.id === characterId);
  if (character === undefined) {
    throw new Error(
      `resolvePerception: character "${characterId}" does not exist in scene "${scene.id}"`,
    );
  }
  const { belief } = character;

  const focus = belief.saw.filter((s) => s.attention === "high").map((s) => s.objectId);
  const peripheral = belief.saw.filter((s) => s.attention === "low").map((s) => s.objectId);
  const seen = new Set([...focus, ...peripheral]);
  const blindSpots = scene.objects.map((o) => o.id).filter((id) => !seen.has(id));

  return {
    characterId,
    viewpoint: characterViewpoint(scene, characterId),
    focus,
    peripheral,
    blindSpots,
    hearing: belief.heard.map((h) =>
      h.fragment === undefined
        ? { objectId: h.objectId, clarity: h.clarity }
        : { objectId: h.objectId, clarity: h.clarity, fragment: h.fragment },
    ),
    assumptions: scene.assumptions
      .filter((a) => a.heldBy === characterId)
      .map((a) => ({
        id: a.id,
        text: a.text,
        anchorObjectId: a.anchorObjectId,
        exposed: progress.exposedAssumptionIds.has(a.id),
      })),
    emotion: belief.emotion,
    innerThought: belief.innerThought,
    // The leak rule: only evidence whose visibleTo includes this character is ever listed.
    inspectables: scene.evidence
      .filter((e) => e.visibleTo.includes(characterId))
      .map((e) => ({
        evidenceId: e.id,
        objectId: e.objectId,
        collected: progress.collectedEvidenceIds.has(e.id),
      })),
  };
}

/** One overheard sentence as the player has pieced it together so far. */
export type OverheardProgress = {
  lineId: string;
  /** Each word, or null while nobody the player has possessed heard it. */
  words: (string | null)[];
  /** Word indexes filled in, so the HUD can fade in new ones. */
  heardIndexes: number[];
  complete: boolean;
};

/**
 * The scene's overheard lines with only the words heard by characters the player has
 * possessed. Order of possession does not matter. Leak rule: a word appears only after
 * possessing someone who heard it.
 */
export function overheardProgress(
  scene: Scene,
  visitedCharacterIds: ReadonlySet<string>,
): OverheardProgress[] {
  return (scene.overheardLines ?? []).map((line) => {
    const heard = new Set<number>();
    for (const [characterId, indexes] of Object.entries(line.heardBy)) {
      if (!visitedCharacterIds.has(characterId)) continue;
      for (const index of indexes) {
        if (index >= 0 && index < line.words.length) heard.add(index);
      }
    }
    const words = line.words.map((word, index) => (heard.has(index) ? word : null));
    return {
      lineId: line.id,
      words,
      heardIndexes: [...heard].sort((a, b) => a - b),
      complete: words.every((word) => word !== null),
    };
  });
}
