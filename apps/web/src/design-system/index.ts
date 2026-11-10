/**
 * Public API of the design system. SHARED (label `ui-kit`, both approve).
 * Features import ONLY from "@/design-system" (AGENTS.md §3, §4.2).
 */
import "./tokens.css";
import "./global.css";

export * from "./motion";

export { Button, type ButtonSize, type ButtonVariant } from "./components/Button";
export { Heading, type HeadingLevel } from "./components/Heading";
export { IconButton } from "./components/IconButton";
export { Kbd } from "./components/Kbd";
export { Text, type TextSize, type TextTone } from "./components/Text";
export { VisuallyHidden } from "./components/VisuallyHidden";

export * from "./icons";
