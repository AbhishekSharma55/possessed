// Cross-field semantic rules: integrity, solvability and generated-scene limits.
import type { Scene } from "./index";
import { isKnownAsset, type AssetKind } from "./asset-registry";
import type { ValidationError } from "./validate";

export type SemanticRule = (scene: Scene) => ValidationError[];

/** Rule 0 (duplicate-id): IDs are unique within characters, objects, evidence and assumptions. */
export const duplicateIds: SemanticRule = (scene) => {
  const errors: ValidationError[] = [];
  const collections: ReadonlyArray<{ name: string; label: string; ids: string[] }> = [
    { name: "characters", label: "character", ids: scene.characters.map((c) => c.id) },
    { name: "objects", label: "object", ids: scene.objects.map((o) => o.id) },
    { name: "evidence", label: "evidence", ids: scene.evidence.map((e) => e.id) },
    { name: "assumptions", label: "assumption", ids: scene.assumptions.map((a) => a.id) },
  ];
  for (const { name, label, ids } of collections) {
    const seen = new Set<string>();
    ids.forEach((id, index) => {
      if (seen.has(id)) {
        errors.push({
          rule: "duplicate-id",
          path: `${name}[${index}].id`,
          message: `${label} id "${id}" is used more than once`,
        });
      }
      seen.add(id);
    });
  }
  return errors;
};

/** Rule 1 (ref-missing): every referenced ID exists. */
export const refMissing: SemanticRule = (scene) => {
  const errors: ValidationError[] = [];
  const characterIds = new Set(scene.characters.map((c) => c.id));
  const objectIds = new Set(scene.objects.map((o) => o.id));
  const evidenceIds = new Set(scene.evidence.map((e) => e.id));
  const assumptionIds = new Set(scene.assumptions.map((a) => a.id));

  const check = (known: Set<string>, kind: string, id: string, path: string) => {
    if (!known.has(id)) {
      errors.push({ rule: "ref-missing", path, message: `${kind} "${id}" does not exist` });
    }
  };

  scene.characters.forEach((character, i) => {
    character.belief.saw.forEach((entry, j) =>
      check(objectIds, "object", entry.objectId, `characters[${i}].belief.saw[${j}].objectId`),
    );
    character.belief.heard.forEach((entry, j) =>
      check(objectIds, "object", entry.objectId, `characters[${i}].belief.heard[${j}].objectId`),
    );
  });
  scene.evidence.forEach((item, i) => {
    check(objectIds, "object", item.objectId, `evidence[${i}].objectId`);
    item.visibleTo.forEach((characterId, j) =>
      check(characterIds, "character", characterId, `evidence[${i}].visibleTo[${j}]`),
    );
  });
  scene.assumptions.forEach((assumption, i) => {
    check(characterIds, "character", assumption.heldBy, `assumptions[${i}].heldBy`);
    check(objectIds, "object", assumption.anchorObjectId, `assumptions[${i}].anchorObjectId`);
    assumption.exposedBy.forEach((evidenceId, j) =>
      check(evidenceIds, "evidence", evidenceId, `assumptions[${i}].exposedBy[${j}]`),
    );
  });
  scene.curse.requiredAssumptionIds.forEach((assumptionId, i) =>
    check(assumptionIds, "assumption", assumptionId, `curse.requiredAssumptionIds[${i}]`),
  );
  (scene.overheardLines ?? []).forEach((line, i) =>
    check(objectIds, "object", line.sourceObjectId, `overheardLines[${i}].sourceObjectId`),
  );
  return errors;
};

/** Rule 2 (evidence-not-visible): every evidence item is visible to at least one character. */
export const evidenceNotVisible: SemanticRule = (scene) =>
  scene.evidence.flatMap((item, i) =>
    item.visibleTo.length === 0
      ? [
          {
            rule: "evidence-not-visible" as const,
            path: `evidence[${i}].visibleTo`,
            message: `evidence "${item.id}" is not visible to any character`,
          },
        ]
      : [],
  );

/** Characters (that exist) who can see each evidence ID. */
function evidenceViewers(scene: Scene): Map<string, Set<string>> {
  const characterIds = new Set(scene.characters.map((c) => c.id));
  return new Map(
    scene.evidence.map((item) => [
      item.id,
      new Set(item.visibleTo.filter((characterId) => characterIds.has(characterId))),
    ]),
  );
}

/**
 * Rule 3 (assumption-not-exposable): every evidence item in `exposedBy` must be collectable
 * by at least one character. Unknown evidence IDs are left to `ref-missing`.
 */
export const assumptionNotExposable: SemanticRule = (scene) => {
  const errors: ValidationError[] = [];
  const viewers = evidenceViewers(scene);
  scene.assumptions.forEach((assumption, i) => {
    assumption.exposedBy.forEach((evidenceId, j) => {
      const seenBy = viewers.get(evidenceId);
      if (seenBy !== undefined && seenBy.size === 0) {
        errors.push({
          rule: "assumption-not-exposable",
          path: `assumptions[${i}].exposedBy[${j}]`,
          message: `assumption "${assumption.id}" cannot be exposed: evidence "${evidenceId}" is not collectable by any character`,
        });
      }
    });
  });
  return errors;
};

/**
 * Rule 4 (no-multi-perspective-key): at least one key assumption needs evidence from 2+
 * characters, and no single character can see all of that evidence alone.
 */
export const noMultiPerspectiveKey: SemanticRule = (scene) => {
  const viewers = evidenceViewers(scene);
  const needsManyPerspectives = scene.assumptions.some((assumption) => {
    if (assumption.importance !== "key") {
      return false;
    }
    const needed = assumption.exposedBy
      .map((evidenceId) => viewers.get(evidenceId))
      .filter((seenBy): seenBy is Set<string> => seenBy !== undefined);
    const union = new Set(needed.flatMap((seenBy) => [...seenBy]));
    if (union.size < 2) {
      return false;
    }
    const soloSolver = [...union].some((characterId) =>
      needed.every((seenBy) => seenBy.has(characterId)),
    );
    return !soloSolver;
  });
  return needsManyPerspectives
    ? []
    : [
        {
          rule: "no-multi-perspective-key",
          path: "assumptions",
          message:
            "no key assumption needs evidence from 2 or more different characters (no one may see all of it alone)",
        },
      ];
};

/** Rule 5 (curse-non-key): the curse only requires key assumptions. */
export const curseNonKey: SemanticRule = (scene) => {
  const importance = new Map(scene.assumptions.map((a) => [a.id, a.importance]));
  return scene.curse.requiredAssumptionIds.flatMap((assumptionId, i) => {
    const level = importance.get(assumptionId);
    return level !== undefined && level !== "key"
      ? [
          {
            rule: "curse-non-key" as const,
            path: `curse.requiredAssumptionIds[${i}]`,
            message: `assumption "${assumptionId}" is "${level}", but the curse requires key assumptions`,
          },
        ]
      : [];
  });
};

// ---- Generated-scene limits (only when scene.source === "generated") ----

export const GENERATED_LIMITS = {
  minCharacters: 2,
  maxCharacters: 4,
  minKeyAssumptions: 2,
  maxKeyAssumptions: 4,
  /** Text fields must be strictly shorter than this many characters. */
  maxTextLength: 200,
} as const;

/** Rule 6a (generated-character-count): 2–4 characters. */
export const generatedCharacterCount: SemanticRule = (scene) => {
  if (scene.source !== "generated") return [];
  const count = scene.characters.length;
  return count < GENERATED_LIMITS.minCharacters || count > GENERATED_LIMITS.maxCharacters
    ? [
        {
          rule: "generated-character-count",
          path: "characters",
          message: `generated scenes need ${GENERATED_LIMITS.minCharacters}-${GENERATED_LIMITS.maxCharacters} characters, got ${count}`,
        },
      ]
    : [];
};

/** Rule 6b (generated-key-count): 2–4 key assumptions. */
export const generatedKeyCount: SemanticRule = (scene) => {
  if (scene.source !== "generated") return [];
  const count = scene.assumptions.filter((a) => a.importance === "key").length;
  return count < GENERATED_LIMITS.minKeyAssumptions || count > GENERATED_LIMITS.maxKeyAssumptions
    ? [
        {
          rule: "generated-key-count",
          path: "assumptions",
          message: `generated scenes need ${GENERATED_LIMITS.minKeyAssumptions}-${GENERATED_LIMITS.maxKeyAssumptions} key assumptions, got ${count}`,
        },
      ]
    : [];
};

/** Every user-visible string in a scene with the path that points at it. */
function textFields(scene: Scene): { path: string; value: string }[] {
  const fields: { path: string; value: string }[] = [
    { path: "title", value: scene.title },
    { path: "frozenMoment", value: scene.frozenMoment },
    { path: "setting.description", value: scene.setting.description },
    { path: "reflection.intro", value: scene.reflection.intro },
    { path: "reflection.closing", value: scene.reflection.closing },
  ];
  scene.characters.forEach((c, i) => {
    fields.push({ path: `characters[${i}].tagline`, value: c.tagline });
    fields.push({ path: `characters[${i}].belief.innerThought`, value: c.belief.innerThought });
    c.belief.heard.forEach((h, j) => {
      if (h.fragment !== undefined) {
        fields.push({ path: `characters[${i}].belief.heard[${j}].fragment`, value: h.fragment });
      }
    });
  });
  scene.evidence.forEach((e, i) => {
    fields.push({ path: `evidence[${i}].title`, value: e.title });
    fields.push({ path: `evidence[${i}].text`, value: e.text });
  });
  scene.assumptions.forEach((a, i) => {
    fields.push({ path: `assumptions[${i}].text`, value: a.text });
    fields.push({ path: `assumptions[${i}].reflection`, value: a.reflection });
  });
  scene.trueTimeline.forEach((t, i) => {
    fields.push({ path: `trueTimeline[${i}].description`, value: t.description });
  });
  (scene.overheardLines ?? []).forEach((line, i) => {
    fields.push({ path: `overheardLines[${i}].words`, value: line.words.join(" ") });
  });
  return fields;
};

/** Rule 6c (generated-text-length): every text field is under 200 characters. */
export const generatedTextLength: SemanticRule = (scene) => {
  if (scene.source !== "generated") return [];
  return textFields(scene)
    .filter((field) => field.value.length >= GENERATED_LIMITS.maxTextLength)
    .map((field) => ({
      rule: "generated-text-length" as const,
      path: field.path,
      message: `text is ${field.value.length} characters; generated scenes allow under ${GENERATED_LIMITS.maxTextLength}`,
    }));
};

/** Rule 7 (generated-unknown-asset): asset keys must exist in the registry. */
export const generatedUnknownAsset: SemanticRule = (scene) => {
  if (scene.source !== "generated") return [];
  const errors: ValidationError[] = [];
  const check = (kind: AssetKind, label: string, key: string, path: string) => {
    if (!isKnownAsset(kind, key)) {
      errors.push({
        rule: "generated-unknown-asset",
        path,
        message: `${label} "${key}" is not in the asset registry`,
      });
    }
  };
  check("room", "roomTemplate", scene.setting.roomTemplate, "setting.roomTemplate");
  scene.characters.forEach((c, i) => {
    check("model", "modelKey", c.modelKey, `characters[${i}].modelKey`);
    check("pose", "pose", c.pose, `characters[${i}].pose`);
  });
  scene.objects.forEach((o, i) => check("object", "assetKey", o.assetKey, `objects[${i}].assetKey`));
  scene.evidence.forEach((e, i) => check("icon", "iconKey", e.iconKey, `evidence[${i}].iconKey`));
  return errors;
};

/**
 * Rules 8a–8c (overheard lines): every listener is a character (`overheard-bad-listener`),
 * every heard index points at a word (`overheard-index-range`), and together the listeners
 * heard every word, so the sentence can always be completed (`overheard-incomplete`).
 * The source object is checked by `ref-missing`.
 */
export const overheardLines: SemanticRule = (scene) => {
  const errors: ValidationError[] = [];
  const characterIds = new Set(scene.characters.map((c) => c.id));
  (scene.overheardLines ?? []).forEach((line, i) => {
    const covered = new Set<number>();
    for (const [characterId, indexes] of Object.entries(line.heardBy)) {
      if (!characterIds.has(characterId)) {
        errors.push({
          rule: "overheard-bad-listener",
          path: `overheardLines[${i}].heardBy.${characterId}`,
          message: `character "${characterId}" does not exist`,
        });
      }
      indexes.forEach((index, j) => {
        if (index < 0 || index >= line.words.length) {
          errors.push({
            rule: "overheard-index-range",
            path: `overheardLines[${i}].heardBy.${characterId}[${j}]`,
            message: `word index ${index} is outside 0–${line.words.length - 1}`,
          });
        } else {
          covered.add(index);
        }
      });
    }
    const missing = line.words.map((_, index) => index).filter((index) => !covered.has(index));
    if (missing.length > 0) {
      errors.push({
        rule: "overheard-incomplete",
        path: `overheardLines[${i}].heardBy`,
        message: `nobody heard word(s) ${missing.join(", ")}, so the line can never be completed`,
      });
    }
  });
  return errors;
};

export const semanticRules: SemanticRule[] = [
  duplicateIds,
  refMissing,
  evidenceNotVisible,
  assumptionNotExposable,
  noMultiPerspectiveKey,
  curseNonKey,
  generatedCharacterCount,
  generatedKeyCount,
  generatedTextLength,
  generatedUnknownAsset,
  overheardLines,
];
