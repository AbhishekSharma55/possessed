// The darkness that hides the camera cut during a transition. The CameraDirector (inside the
// canvas) writes its opacity every frame; <TransitionVeil> (DOM) registers the element. Writing
// the style directly avoids re-rendering React 60 times a second.
let veilElement: HTMLElement | null = null;
/** Last value written, so callers can reset the veil every frame without touching the DOM. */
let current = "0.000";

export function registerVeil(element: HTMLElement | null): void {
  veilElement = element;
  current = "0.000";
  if (element) element.style.opacity = current;
}

export function setVeilOpacity(opacity: number): void {
  const next = opacity.toFixed(3);
  if (next === current) return;
  current = next;
  if (veilElement) veilElement.style.opacity = next;
}
