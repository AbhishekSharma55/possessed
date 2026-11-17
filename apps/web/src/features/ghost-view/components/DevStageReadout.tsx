// Dev-only: the perf readout in the top-right slot, in every 3D mode (ghost, possessed,
// curse-lifted). Not rendered in production builds.
import { HudSlot } from "@/design-system";
import { DevReadout } from "./DevReadout";

export function DevStageReadout() {
  if (!import.meta.env.DEV) return null;
  return (
    <HudSlot name="topRight">
      <DevReadout />
    </HudSlot>
  );
}
