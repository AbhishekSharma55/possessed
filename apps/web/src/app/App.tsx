import { Hud, HudProvider } from "@/design-system";
import { isMode, screens, type Mode } from "./screens";

// TODO(S8): read mode from store. Until Person B's scene-slice lands, dev builds
// can pick a screen with `?mode=<mode>`; production always starts on the title.
function readStubMode(): Mode {
  if (!import.meta.env.DEV) return "title";
  const param = new URLSearchParams(window.location.search).get("mode");
  return isMode(param) ? param : "title";
}

export function App() {
  const mode = readStubMode();
  const Screen = screens[mode];

  return (
    <HudProvider>
      <div data-mode={mode}>{Screen ? <Screen /> : null}</div>
      <Hud />
    </HudProvider>
  );
}
