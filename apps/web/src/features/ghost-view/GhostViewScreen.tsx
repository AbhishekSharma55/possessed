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
import { copy } from "./copy";

export function GhostViewScreen() {
  return (
    <>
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
        <Panel padding="sm" as="aside" aria-label={copy.innerThoughtLabel}>
          <Text>{copy.innerThought}</Text>
        </Panel>
      </HudSlot>

      <HudSlot name="bottomCenter">
        <Panel padding="sm">
          <Text size="sm">{copy.possessHint}</Text>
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
