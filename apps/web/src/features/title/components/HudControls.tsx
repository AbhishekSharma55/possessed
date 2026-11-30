// Mute, calm mode and help in the topRight HUD slot, in every mode after the title.
import { useState } from "react";
import {
  CalmIcon,
  HelpIcon,
  HudSlot,
  IconButton,
  Kbd,
  MuteIcon,
  Overlay,
  Text,
  Toggle,
  UnmuteIcon,
} from "@/design-system";
import { selectMode, selectSettings } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "../copy";
import styles from "./HudControls.module.css";

export function HudControls() {
  const mode = useGameStore(selectMode);
  const settings = useGameStore(selectSettings);
  const setMuted = useGameStore((s) => s.setMuted);
  const setCalmMode = useGameStore((s) => s.setCalmMode);
  const setHighContrast = useGameStore((s) => s.setHighContrast);
  // UI-only state: whether the help panel is open.
  const [helpOpen, setHelpOpen] = useState(false);

  if (mode === "title") return null;

  return (
    <>
      <HudSlot name="topRight">
        <IconButton
          label={settings.muted ? copy.unmute : copy.mute}
          icon={settings.muted ? <MuteIcon /> : <UnmuteIcon />}
          variant="secondary"
          pressed={settings.muted}
          onClick={() => setMuted(!settings.muted)}
        />
        <IconButton
          label={settings.calmMode ? copy.calmOn : copy.calmOff}
          icon={<CalmIcon />}
          variant="secondary"
          pressed={settings.calmMode}
          onClick={() => setCalmMode(!settings.calmMode)}
        />
        <IconButton
          label={copy.help}
          icon={<HelpIcon />}
          variant="secondary"
          onClick={() => setHelpOpen(true)}
        />
      </HudSlot>

      <Overlay open={helpOpen} onClose={() => setHelpOpen(false)} title={copy.helpTitle}>
        <div className={styles.help}>
          <Text>{copy.helpIntro}</Text>
          <Toggle
            label={copy.contrastLabel}
            description={copy.contrastDescription}
            checked={settings.highContrast}
            onChange={setHighContrast}
          />
          <dl className={styles.keys}>
            {copy.helpKeys.map((item) => (
              <div key={item.key} className={styles.row}>
                <dt>
                  <Kbd>{item.key}</Kbd>
                </dt>
                <dd>{item.action}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Overlay>
    </>
  );
}
