// Movement and look input, shared by ghost drift and the possessed head-turn (issue #20).
// Keys are bound once in app/use-global-keys.ts, which calls pressControl / releaseControl.
// The CameraDirector (one camera owner) reads controlAxes() every frame and the drag delta.
// Module-level like veil.ts: per-frame input must not go through the store.

/** Direction intent: x is right (+) / left (-), y is forward or up (+) / back or down (-). */
export type ControlAxes = { x: number; y: number };

const KEY_AXES: Readonly<Record<string, ControlAxes>> = {
  w: { x: 0, y: 1 },
  arrowup: { x: 0, y: 1 },
  s: { x: 0, y: -1 },
  arrowdown: { x: 0, y: -1 },
  a: { x: -1, y: 0 },
  arrowleft: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
  arrowright: { x: 1, y: 0 },
};

const held = new Set<string>();

/** True if `key` is a movement or look key. */
export function isControlKey(key: string): boolean {
  return Object.hasOwn(KEY_AXES, key.toLowerCase());
}

/** Marks a movement key as held. Returns false for keys that are not controls. */
export function pressControl(key: string): boolean {
  const lower = key.toLowerCase();
  if (!Object.hasOwn(KEY_AXES, lower)) return false;
  held.add(lower);
  return true;
}

export function releaseControl(key: string): boolean {
  return held.delete(key.toLowerCase());
}

/** Drops every held key (window blur, mode change): nothing keeps moving on its own. */
export function clearControls(): void {
  held.clear();
}

/** The combined direction of all held keys, each axis in [-1, 1]. */
export function controlAxes(): ControlAxes {
  let x = 0;
  let y = 0;
  for (const key of held) {
    const axes = KEY_AXES[key];
    if (axes === undefined) continue;
    x += axes.x;
    y += axes.y;
  }
  return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
}

// ---------------------------------------------------------------------------
// Pointer drag on the canvas: turns the ghost, or the possessed character's head.
// ---------------------------------------------------------------------------

/** Pixels of movement before a press counts as a drag rather than a click. */
export const DRAG_THRESHOLD_PX = 5;

const drag = { active: false, moved: 0, dx: 0, dy: 0, lastX: 0, lastY: 0, wasDrag: false };

export function beginDrag(x: number, y: number): void {
  drag.active = true;
  drag.moved = 0;
  drag.lastX = x;
  drag.lastY = y;
  drag.wasDrag = false;
}

export function moveDrag(x: number, y: number): void {
  if (!drag.active) return;
  const dx = x - drag.lastX;
  const dy = y - drag.lastY;
  drag.lastX = x;
  drag.lastY = y;
  drag.moved += Math.hypot(dx, dy);
  if (drag.moved > DRAG_THRESHOLD_PX) drag.wasDrag = true;
  drag.dx += dx;
  drag.dy += dy;
}

/** Ends the press. Returns true if it was a click (barely moved), false if it was a drag. */
export function endDrag(): boolean {
  const click = drag.active && !drag.wasDrag;
  drag.active = false;
  return click;
}

/** True while the pointer is held down, or for the click that ends a drag. */
export function isDragging(): boolean {
  return drag.wasDrag;
}

/** Drag movement since the last call, in pixels. */
export function consumeDrag(): { dx: number; dy: number } {
  const delta = { dx: drag.dx, dy: drag.dy };
  drag.dx = 0;
  drag.dy = 0;
  return delta;
}

/** Test helper: back to no input. */
export function resetControls(): void {
  clearControls();
  drag.active = false;
  drag.moved = 0;
  drag.dx = 0;
  drag.dy = 0;
  drag.wasDrag = false;
}
