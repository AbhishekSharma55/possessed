// Title screen (F8): the game's name, one primary action to begin Scene 1, the other Story
// scenes, Your Story mode, and calm mode before anything moves.
import { Button, Heading, ScreenShell, Text, Toggle } from "@/design-system";
import { STORY_SCENES } from "@/state/scene-catalogue";
import { selectSettings } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import styles from "./TitleScreen.module.css";

export function TitleScreen() {
  const loadSceneFromUrl = useGameStore((s) => s.loadSceneFromUrl);
  const setMode = useGameStore((s) => s.setMode);
  const setCalmMode = useGameStore((s) => s.setCalmMode);
  const setHighContrast = useGameStore((s) => s.setHighContrast);
  const settings = useGameStore(selectSettings);
  const loadError = useGameStore((s) => s.loadError);
  const [first, ...others] = STORY_SCENES;

  return (
    <ScreenShell label={copy.screenLabel} align="center" width="narrow">
      <div className={styles.screen}>
        <header className={styles.header}>
          <Heading level={1} variant="title">
            {copy.title}
          </Heading>
          <Text tone="muted">{copy.tagline}</Text>
        </header>

        <div className={styles.actions}>
          {first ? (
            <Button variant="primary" size="lg" onClick={() => void loadSceneFromUrl(first.url)}>
              {copy.begin}
            </Button>
          ) : null}
          {others.map((scene) => (
            <Button key={scene.id} onClick={() => void loadSceneFromUrl(scene.url)}>
              {copy.play(scene.title)}
            </Button>
          ))}
          <Button variant="ghost" onClick={() => setMode("your-story-input")}>
            {copy.yourStory}
          </Button>
        </div>

        <div className={styles.settings}>
          <Toggle
            label={copy.calmLabel}
            description={copy.calmDescription}
            checked={settings.calmMode}
            onChange={setCalmMode}
          />
          <Toggle
            label={copy.contrastLabel}
            description={copy.contrastDescription}
            checked={settings.highContrast}
            onChange={setHighContrast}
          />
        </div>

        {loadError ? (
          <Text tone="muted" size="sm">
            {copy.loadError}
          </Text>
        ) : null}
      </div>
    </ScreenShell>
  );
}
