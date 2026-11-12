// PerceptionLayers type: output of the perception engine, input of the renderer.
// See docs/03-design/perspective-system.md. The renderer reads ONLY this type, never belief data.
import type { Emotion, Vec3 } from "./index";

export type PerceptionLayers = {
  /** The possessed character. The renderer uses it to pick which figure is hidden or highlighted. */
  characterId: string;
  /**
   * Camera placement. Person A places the camera at `position` raised to `eyeHeight`,
   * aims it at `lookAt`, and puts the audio listener at the same point.
   */
  viewpoint: { position: Vec3; eyeHeight: number; lookAt: Vec3 };
  /** Object IDs seen with high attention. Rendered sharp and slightly brighter. */
  focus: string[];
  /** Object IDs seen with low attention. Rendered with a soft blur. */
  peripheral: string[];
  /**
   * Object IDs the character did not notice. Covered by volumetric fog; the objects stay
   * in the scene graph and are only occluded, so possession switches stay instant.
   */
  blindSpots: string[];
  /**
   * Sounds the character heard. `clarity` picks clear vs low-pass audio; `fragment` is shown
   * as a subtitle, and partial lines glitch at the edges.
   */
  hearing: { objectId: string; clarity: "clear" | "muffled"; fragment?: string }[];
  /**
   * The character's assumptions as handwritten ghost text floating near `anchorObjectId`
   * (with a HUD text fallback). `exposed` renders the text cracked and dimmed.
   */
  assumptions: { id: string; text: string; anchorObjectId: string; exposed: boolean }[];
  /** Drives colour grade, vignette strength and heartbeat rate. */
  emotion: Emotion;
  /** One line shown in the HUD while possessing (the character's inner thought). */
  innerThought: string;
  /**
   * Evidence this character can inspect. Rendered with a candle-glow outline and made
   * clickable; `collected` dims the glow. Evidence not listed here must never render.
   */
  inspectables: { evidenceId: string; objectId: string; collected: boolean }[];
};
