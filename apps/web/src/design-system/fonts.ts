// Font files that code needs by URL (CSS fonts are loaded by global.css).
// 3D text (troika, via drei <Text>) cannot read woff2, so ghost text uses a woff copy of Caveat.
import ghostTextWoff from "./fonts/caveat-latin-600-normal.woff?url";

export const fontUrls = {
  /** Caveat 600, for assumption ghost text rendered in 3D. */
  ghostText3d: ghostTextWoff,
} as const;
