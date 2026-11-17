// Ghost text = assumption (perspective-system.md "Assumptions"): each of the possessed
// character's assumptions written in Caveat, floating above its anchor object and facing the
// camera. Exposed assumptions are dimmed and cracked. The HUD lists the same text as a
// readable fallback (AGENTS.md §10).
import { Billboard, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { PerceptionLayers, SceneObject } from "@possessed/scene-schema";
import { useRef } from "react";
import { MeshBasicMaterial, type Group } from "three";
import { duration, fontUrls } from "@/design-system";
import { palette, useCalmMode } from "@/world/core";

/** How high above its anchor the text floats, by anchor height. */
function liftFor(anchorY: number): number {
  return anchorY < 0.3 ? 1.6 : 0.45;
}

/** Shared base material: troika derives the text shader from it, keeping depthTest off. */
const overlayMaterial = new MeshBasicMaterial({
  transparent: true,
  depthTest: false,
  depthWrite: false,
  toneMapped: false,
});

const MAX_WIDTH = 1.6;
const FONT_SIZE = 0.13;

type GhostLineProps = {
  text: string;
  exposed: boolean;
  position: readonly [number, number, number];
  phase: number;
  calm: boolean;
};

/**
 * Ghost text keeps roughly the same on-screen size at any distance, so a line anchored next to
 * the camera does not fill the screen and one across the room stays readable.
 */
export function ghostTextScale(distance: number): number {
  return Math.min(1.4, Math.max(0.35, distance / REFERENCE_DISTANCE));
}
const REFERENCE_DISTANCE = 3;

/** Lines mount at the dive's 0.9 s peak; they write in from 1.5 s to 1.8 s (design.md timeline). */
const WRITE_IN_DELAY_MS = 600;
const WRITE_IN_MS = 300;

/** 0..1 visibility of a line `sinceMountMs` after it mounted. Calm mode: one crossfade, no delay. */
export function writeInProgress(sinceMountMs: number, calm: boolean): number {
  const delay = calm ? 0 : WRITE_IN_DELAY_MS;
  const length = calm ? duration.crossfade : WRITE_IN_MS;
  return Math.min(1, Math.max(0, (sinceMountMs - delay) / length));
}

type TroikaText = { fillOpacity: number; outlineOpacity: number };

function GhostLine({ text, exposed, position, phase, calm }: GhostLineProps) {
  const group = useRef<Group>(null);
  const textRef = useRef<TroikaText | null>(null);
  const mountedAt = useRef(performance.now());
  const fill = exposed ? 0.5 : 0.95;
  const outline = exposed ? 0.4 : 0.6;
  useFrame(({ clock, camera }) => {
    if (!group.current) return;
    if (textRef.current) {
      const shown = writeInProgress(performance.now() - mountedAt.current, calm);
      textRef.current.fillOpacity = fill * shown;
      textRef.current.outlineOpacity = outline * shown;
    }
    const drift = calm ? 0 : Math.sin(clock.elapsedTime * 1.05 + phase) * 0.02;
    // A slow drift: about 2 cm over 6 seconds, far below 3 Hz. Still in calm mode.
    group.current.position.y = position[1] + drift;
    group.current.scale.setScalar(
      ghostTextScale(camera.position.distanceTo(group.current.position)),
    );
  });

  return (
    <group ref={group} position={[position[0], position[1], position[2]]}>
      <Billboard>
        <Text
          ref={(mesh: unknown) => {
            textRef.current = (mesh as TroikaText | null) ?? null;
          }}
          font={fontUrls.ghostText3d}
          fontSize={FONT_SIZE}
          maxWidth={MAX_WIDTH}
          lineHeight={1.15}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          color={exposed ? palette.mist : palette.truth}
          fillOpacity={0}
          outlineWidth={0.006}
          outlineColor={exposed ? palette.void : palette.curse}
          outlineOpacity={0}
          // Ghost text is a thought, not an object: walls and people never hide it.
          material={overlayMaterial}
          renderOrder={10}
        >
          {text}
        </Text>
        {exposed ? (
          // The crack: a thin truth-coloured line through the text.
          <mesh position={[0, 0, 0.01]} rotation={[0, 0, -0.08]}>
            <planeGeometry args={[MAX_WIDTH * 0.9, 0.008]} />
            <meshBasicMaterial color={palette.truth} transparent opacity={0.7} toneMapped={false} />
          </mesh>
        ) : null}
      </Billboard>
    </group>
  );
}

type GhostTextProps = {
  assumptions: PerceptionLayers["assumptions"];
  objects: readonly SceneObject[];
};

export function GhostText({ assumptions, objects }: GhostTextProps) {
  const calm = useCalmMode();
  return (
    <>
      {assumptions.map((assumption, index) => {
        const anchor = objects.find((o) => o.id === assumption.anchorObjectId);
        if (!anchor) return null;
        const [x, y, z] = anchor.position;
        // Each line gets its own height, so lines anchored at different objects that line up
        // in the character's view (e.g. Maya's doorway and table) never overlap.
        return (
          <GhostLine
            key={assumption.id}
            text={assumption.text}
            exposed={assumption.exposed}
            position={[x, y + liftFor(y) + index * 0.3, z]}
            phase={index * 1.7}
            calm={calm}
          />
        );
      })}
    </>
  );
}
