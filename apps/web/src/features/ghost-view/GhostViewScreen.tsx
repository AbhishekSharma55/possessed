// TODO(A2): placeholder. Replace with the real ghost view (GhostCamera, hover
// cards, first-time hint). For now it fills every HUD slot with sample content
// so the HUD layout can be checked, and (from S3) renders the test room.
import {
  BookIcon,
  Button,
  CalmIcon,
  Heading,
  HelpIcon,
  HudSlot,
  IconButton,
  Panel,
  Text,
  UnmuteIcon,
} from "@/design-system";
import { SceneContent } from "@/world/core";
import { useEffect, useState } from "react";
import { DevReadout } from "./components/DevReadout";
import { copy } from "./copy";
import { placeholderScene } from "./placeholder-scene";
import { PlaceholderRoom } from "./world/PlaceholderRoom";

export function GhostViewScreen() {
  // TODO(A2): hover is transient UI state; A2 decides whether it moves to the
  // possession slice (e.g. for keyboard focus of characters).
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hovered = placeholderScene.characters.find((character) => character.id === hoveredId);

  useEffect(() => {
    document.body.style.cursor = hoveredId ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hoveredId]);

  return (
    <>
      <SceneContent>
        <PlaceholderRoom hoveredId={hoveredId} onHover={setHoveredId} />
      </SceneContent>

      <HudSlot name="topLeft">
        <Panel padding="sm">
          <Heading level={2} variant="title">
            {copy.sceneTitle}
          </Heading>
          <Text tone="muted" size="sm">
            {copy.frozenMoment}
          </Text>
        </Panel>
      </HudSlot>

      <HudSlot name="topRight">
        <IconButton label={copy.mute} icon={<UnmuteIcon />} variant="secondary" />
        <IconButton label={copy.calm} icon={<CalmIcon />} variant="secondary" />
        <IconButton label={copy.help} icon={<HelpIcon />} variant="secondary" />
      </HudSlot>

      <HudSlot name="bottomLeft">
        {import.meta.env.DEV ? <DevReadout /> : null}
        <Panel padding="sm" as="aside" aria-label={copy.innerThoughtLabel}>
          <Text>{copy.innerThought}</Text>
        </Panel>
      </HudSlot>

      <HudSlot name="bottomCenter">
        <Panel padding="sm">
          <Text size="sm">
            {hovered ? `${hovered.name}. ${hovered.tagline}.` : copy.possessHint}
          </Text>
        </Panel>
      </HudSlot>

      <HudSlot name="bottomRight">
        <Button>
          <BookIcon />
          {copy.grimoire}
          <Text as="span" tone="muted" size="sm">
            {copy.evidenceCount}
          </Text>
        </Button>
      </HudSlot>
    </>
  );
}
