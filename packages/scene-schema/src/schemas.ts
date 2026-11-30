// Zod schemas for every scene entity (structure and types).
import { z } from "zod";

/** Non-empty string after trimming whitespace. */
const text = () =>
  z.string().refine((value) => value.trim().length > 0, {
    message: "must not be empty",
  });

const id = text;

export const Vec3Schema = z.tuple([
  z.number().finite(),
  z.number().finite(),
  z.number().finite(),
]);

export const EmotionSchema = z.enum([
  "hurt",
  "distracted",
  "happy",
  "uneasy",
  "defensive",
  "anxious",
  "neutral",
]);

export const BeliefStateSchema = z
  .object({
    eyeHeight: z.number().finite().positive(),
    lookAt: Vec3Schema,
    emotion: EmotionSchema,
    saw: z.array(
      z
        .object({
          objectId: id(),
          attention: z.enum(["high", "low"]),
        })
        .strict(),
    ),
    heard: z.array(
      z
        .object({
          objectId: id(),
          clarity: z.enum(["clear", "muffled"]),
          fragment: text().optional(),
        })
        .strict(),
    ),
    innerThought: text(),
  })
  .strict();

export const CharacterSchema = z
  .object({
    id: id(),
    name: text(),
    tagline: text(),
    modelKey: text(),
    pose: text(),
    position: Vec3Schema,
    belief: BeliefStateSchema,
  })
  .strict();

export const SceneObjectSchema = z
  .object({
    id: id(),
    label: text(),
    assetKey: text(),
    position: Vec3Schema,
    kind: z.enum(["prop", "sound-source", "character-part"]),
  })
  .strict();

export const EvidenceSchema = z
  .object({
    id: id(),
    objectId: id(),
    visibleTo: z.array(id()),
    title: text(),
    text: text(),
    iconKey: text(),
  })
  .strict();

export const AssumptionSchema = z
  .object({
    id: id(),
    heldBy: id(),
    text: text(),
    anchorObjectId: id(),
    exposedBy: z.array(id()).min(1),
    reflection: text(),
    importance: z.enum(["key", "optional", "bonus"]),
  })
  .strict();

export const TimelineEventSchema = z
  .object({
    t: text(),
    description: text(),
    cameraHint: text().optional(),
  })
  .strict();

/**
 * One sentence spoken in the scene, split into words. Each character heard only some of the
 * words (by index). The player pieces the sentence together by possessing the listeners.
 */
export const OverheardLineSchema = z
  .object({
    id: id(),
    /** Where the sentence was spoken, e.g. the phone it was said into. */
    sourceObjectId: id(),
    words: z.array(text()).min(1),
    /** characterId → indexes into `words` that this character heard. */
    heardBy: z.record(id(), z.array(z.number().int())),
  })
  .strict();

export const SceneSchema = z
  .object({
    schemaVersion: z.string(),
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
      message: "must be a lowercase slug such as 'the-empty-chair'",
    }),
    title: text(),
    source: z.enum(["story", "generated"]),
    setting: z
      .object({
        roomTemplate: text(),
        timeLabel: text(),
        description: text(),
      })
      .strict(),
    frozenMoment: text(),
    characters: z.array(CharacterSchema).min(2).max(5),
    objects: z.array(SceneObjectSchema),
    evidence: z.array(EvidenceSchema),
    assumptions: z.array(AssumptionSchema),
    curse: z
      .object({
        requiredAssumptionIds: z.array(id()).min(1),
      })
      .strict(),
    trueTimeline: z.array(TimelineEventSchema).min(1),
    reflection: z
      .object({
        intro: text(),
        closing: text(),
      })
      .strict(),
    /** Optional (schema 1.1.0): sentences the player assembles across characters. */
    overheardLines: z.array(OverheardLineSchema).optional(),
  })
  .strict();
