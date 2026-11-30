// Public exports of @possessed/scene-schema. The only file other packages import from.
import type { z } from "zod";
import type {
  AssumptionSchema,
  BeliefStateSchema,
  CharacterSchema,
  EmotionSchema,
  EvidenceSchema,
  OverheardLineSchema,
  SceneObjectSchema,
  SceneSchema,
  TimelineEventSchema,
  Vec3Schema,
} from "./schemas";

export const PACKAGE_NAME = "@possessed/scene-schema";

export {
  AssumptionSchema,
  BeliefStateSchema,
  CharacterSchema,
  EmotionSchema,
  EvidenceSchema,
  OverheardLineSchema,
  SceneObjectSchema,
  SceneSchema,
  TimelineEventSchema,
  Vec3Schema,
} from "./schemas";

export { SCHEMA_VERSION, SUPPORTED_SCHEMA_VERSIONS, formatErrors, validateScene } from "./validate";
export type { RuleId, ValidationError, ValidationResult } from "./validate";
export type { PerceptionLayers } from "./perception";
export {
  ICON_KEYS,
  MODEL_KEYS,
  OBJECT_ASSET_KEYS,
  POSES,
  ROOM_TEMPLATES,
  isKnownAsset,
} from "./asset-registry";
export type {
  AssetKind,
  IconKey,
  ModelKey,
  ObjectAssetKey,
  Pose,
  RoomTemplate,
} from "./asset-registry";

export type Scene = z.infer<typeof SceneSchema>;
export type Character = z.infer<typeof CharacterSchema>;
export type BeliefState = z.infer<typeof BeliefStateSchema>;
export type SceneObject = z.infer<typeof SceneObjectSchema>;
export type Evidence = z.infer<typeof EvidenceSchema>;
export type Assumption = z.infer<typeof AssumptionSchema>;
export type TimelineEvent = z.infer<typeof TimelineEventSchema>;
export type OverheardLine = z.infer<typeof OverheardLineSchema>;
export type Emotion = z.infer<typeof EmotionSchema>;
export type Vec3 = z.infer<typeof Vec3Schema>;
