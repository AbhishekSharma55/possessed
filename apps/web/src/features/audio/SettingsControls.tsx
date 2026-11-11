// Always-visible mute and calm-mode buttons (accessibility.md: mute toggle always visible).
import { CalmIcon, HudSlot, IconButton, SoundOffIcon, SoundOnIcon } from "@/design-system";
import { selectSettings } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";

export function SettingsControls() {
  const settings = useGameStore(selectSettings);
  const setMuted = useGameStore((s) => s.setMuted);
  const setCalmMode = useGameStore((s) => s.setCalmMode);

  return (
    <HudSlot name="topRight">
      <IconButton
        label={settings.muted ? copy.unmute : copy.mute}
        aria-pressed={settings.muted}
        aria-keyshortcuts="M"
        icon={settings.muted ? <SoundOffIcon /> : <SoundOnIcon />}
        onClick={() => setMuted(!settings.muted)}
      />
      <IconButton
        label={copy.calmMode}
        aria-pressed={settings.calmMode}
        icon={<CalmIcon />}
        onClick={() => setCalmMode(!settings.calmMode)}
      />
    </HudSlot>
  );
}
