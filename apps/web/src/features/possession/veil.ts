// The darkness that hides the camera cut during a transition. The CameraDirector (inside the
// canvas) writes its opacity every frame; <TransitionVeil> (DOM) registers the element. Writing
// the style directly avoids re-rendering React 60 times a second.
let veilElement: HTMLElement | null = null;

export function registerVeil(element: HTMLElement | null): void {
  veilElement = element;
}

export function setVeilOpacity(opacity: number): void {
  if (veilElement) veilElement.style.opacity = opacity.toFixed(3);
}
