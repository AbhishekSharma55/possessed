/**
 * Public API of the design system. SHARED (label `ui-kit`, both approve).
 * Features import ONLY from "@/design-system" (AGENTS.md §3, §4.2).
 */
import "./tokens.css";
import "./global.css";

export { fontUrls } from "./fonts";
export * from "./motion";

export { Button, type ButtonSize, type ButtonVariant } from "./components/Button";
export { Card, type CardVariant } from "./components/Card";
export { Heading, type HeadingLevel } from "./components/Heading";
export { IconButton } from "./components/IconButton";
export { Kbd } from "./components/Kbd";
export { Overlay } from "./components/Overlay";
export { HUD_SLOTS, Hud, HudProvider, HudSlot, type HudSlotName } from "./components/Hud";
export { Panel } from "./components/Panel";
export { Reticle } from "./components/Reticle";
export { ScreenShell } from "./components/ScreenShell";
export { Text, type TextSize, type TextTone } from "./components/Text";
export { Toast } from "./components/Toast";
export { Toggle } from "./components/Toggle";
export { Tooltip } from "./components/Tooltip";
export { VisuallyHidden } from "./components/VisuallyHidden";

export * from "./icons";
