import { Effect } from "postprocessing";
import { Color, Uniform } from "three";

// Desaturate, pull towards a tint (by luminance) and darken the edges, in one pass.
const fragmentShader = /* glsl */ `
uniform vec3 tint;
uniform float desaturation;
uniform float tintStrength;
uniform float vignette;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  float luma = dot(inputColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  vec3 color = mix(inputColor.rgb, vec3(luma), desaturation);
  color = mix(color, luma * tint * 1.8, tintStrength);
  float edge = smoothstep(0.35, 0.85, distance(uv, vec2(0.5)));
  color *= 1.0 - edge * vignette;
  outputColor = vec4(color, inputColor.a);
}
`;

export type GhostGradeOptions = {
  /** Tint colour (hex from world/core palette). */
  tint: string;
  /** 0 = full colour, 1 = greyscale. */
  desaturation: number;
  /** 0–1, how far the image moves towards the tint. */
  tintStrength: number;
  /** 0–1, edge darkening. */
  vignette: number;
};

export class GhostGradeEffect extends Effect {
  constructor({ tint, desaturation, tintStrength, vignette }: GhostGradeOptions) {
    super("GhostGradeEffect", fragmentShader, {
      uniforms: new Map<string, Uniform>([
        ["tint", new Uniform(new Color(tint))],
        ["desaturation", new Uniform(desaturation)],
        ["tintStrength", new Uniform(tintStrength)],
        ["vignette", new Uniform(vignette)],
      ]),
    });
  }
}
