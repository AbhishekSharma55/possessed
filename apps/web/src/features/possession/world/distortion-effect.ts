// The possession distortion pass: chromatic aberration, radial blur, desaturation and a dip
// towards void, scaled by one shared `strength` uniform that the CameraDirector writes each frame.
import { Effect, EffectAttribute } from "postprocessing";
import { Uniform } from "three";

/** Shared so the CameraDirector can drive it without React re-renders. */
export const distortionStrengthUniform = new Uniform(0);

export function setDistortion(strength: number): void {
  distortionStrengthUniform.value = strength;
}

const fragmentShader = /* glsl */ `
uniform float strength;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  if (strength <= 0.001) {
    outputColor = inputColor;
    return;
  }
  vec2 dir = uv - vec2(0.5);
  vec2 shift = dir * 0.02 * strength;
  vec3 color = vec3(
    texture2D(inputBuffer, uv + shift).r,
    inputColor.g,
    texture2D(inputBuffer, uv - shift).b
  );
  vec3 blurred = color;
  for (int i = 1; i < 6; i++) {
    blurred += texture2D(inputBuffer, uv - dir * 0.014 * strength * float(i)).rgb;
  }
  color = blurred / 6.0;
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(color, vec3(luma), 0.8 * strength);
  color *= 1.0 - 0.45 * strength;
  outputColor = vec4(color, inputColor.a);
}
`;

export class DistortionEffect extends Effect {
  constructor() {
    super("PossessionDistortionEffect", fragmentShader, {
      // It samples neighbouring pixels, so it needs its own pass.
      attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, Uniform>([["strength", distortionStrengthUniform]]),
    });
  }
}
