import { useState } from "react";
import { Button, Heading, ScreenShell, Stack, Text, Toggle } from "@/design-system";
import { STORY_SCENES } from "@/state/scene-catalogue";
import { selectSettings } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import styles from "./TitleScreen.module.css";

export function TitleScreen() {
  const loadSceneFromUrl = useGameStore((s) => s.loadSceneFromUrl);
  const setMode = useGameStore((s) => s.setMode);
  const loadError = useGameStore((s) => s.loadError);
  const settings = useGameStore(selectSettings);
  const setCalmMode = useGameStore((s) => s.setCalmMode);
  const [loading, setLoading] = useState(false);

  const start = async (url: string) => {
    setLoading(true);
    await loadSceneFromUrl(url);
    setLoading(false);
  };

  const [first, second] = STORY_SCENES;

  return (
    <ScreenShell label={copy.screenLabel} width="narrow">
      <Stack gap={6} className={styles.hero}>
        <Heading level={1} display>
          {copy.title}
        </Heading>
        <Text size="lg" tone="accent">
          {copy.tagline}
        </Text>
        <Text tone="muted">{copy.intro}</Text>
        <Stack gap={3}>
          {first !== undefined && (
            <Button variant="primary" size="lg" disabled={loading} onClick={() => void start(first.url)}>
              {loading ? copy.loading : copy.begin}
            </Button>
          )}
          {second !== undefined && (
            <Button variant="secondary" disabled={loading} onClick={() => void start(second.url)}>
              {copy.sceneTwo(second.title)}
            </Button>
          )}
          <Button variant="ghost" disabled={loading} onClick={() => setMode("your-story-input")}>
            {copy.yourStory}
          </Button>
        </Stack>
        <Toggle label={copy.calmMode} checked={settings.calmMode} onChange={setCalmMode} />
        {loadError !== null && (
          <Text role="alert" tone="accent">
            {copy.loadError(loadError)}
          </Text>
        )}
      </Stack>
    </ScreenShell>
  );
}
