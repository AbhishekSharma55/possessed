// Reflection (F6, Req 3.2): each exposed assumption, the evidence that exposed it, and how it formed.
import { Button, Card, Heading, Panel, ScreenShell, Stack, Text } from "@/design-system";
import { nextStoryScene } from "@/state/scene-catalogue";
import { selectExposureReport, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";
import { copy } from "./copy";
import styles from "./ReflectionScreen.module.css";

export function ReflectionScreen() {
  const scene = useGameStore(selectScene);
  const report = useGameStore(selectExposureReport);
  const setMode = useGameStore((s) => s.setMode);
  const setScene = useGameStore((s) => s.setScene);
  const loadSceneFromUrl = useGameStore((s) => s.loadSceneFromUrl);

  if (scene === null) return null;
  const next = nextStoryScene(scene.id);
  const generated = scene.source === "generated";
  const nameOf = (id: string) => scene.characters.find((c) => c.id === id)?.name ?? id;

  const replay = () => {
    setScene(scene);
    setMode("ghost");
  };

  const yourStory = () => {
    setMode("title");
    setMode("your-story-input");
  };

  return (
    <ScreenShell label={copy.reflectionTitle} align="start">
      <Stack gap={6}>
        <Stack gap={2}>
          <Heading level={1} display>
            {scene.title}
          </Heading>
          {generated && <Text tone="accent">{copy.aiLabel}</Text>}
          <Heading level={2}>{copy.reflectionTitle}</Heading>
          <Text size="lg">{scene.reflection.intro}</Text>
        </Stack>

        <ol className={styles.list}>
          {report.map((entry) => (
            <li key={entry.assumption.id}>
              <Panel>
                <Stack gap={4}>
                  <Card variant="assumption" meta={copy.heldBy(nameOf(entry.assumption.heldBy))} exposed>
                    {entry.assumption.text}
                  </Card>
                  <Stack gap={2}>
                    <Text size="sm" tone="muted">
                      {copy.evidenceLabel}
                    </Text>
                    <div className={styles.evidence}>
                      {entry.evidence.map((item) => (
                        <Card key={item.id} variant="evidence" title={item.title}>
                          {item.text}
                        </Card>
                      ))}
                    </div>
                  </Stack>
                  <Text>{entry.reflection}</Text>
                </Stack>
              </Panel>
            </li>
          ))}
        </ol>

        <Text size="lg">{scene.reflection.closing}</Text>

        <Stack direction="row" gap={3} wrap>
          {next !== null ? (
            <Button variant="primary" onClick={() => void loadSceneFromUrl(next.url)}>
              {copy.nextScene(next.title)}
            </Button>
          ) : (
            <Button variant="primary" onClick={yourStory}>
              {copy.yourStory}
            </Button>
          )}
          <Button variant="secondary" onClick={replay}>
            {copy.replay}
          </Button>
          {next !== null && (
            <Button variant="ghost" onClick={yourStory}>
              {copy.yourStory}
            </Button>
          )}
          <Button variant="ghost" onClick={() => setMode("title")}>
            {copy.backToTitle}
          </Button>
        </Stack>
      </Stack>
    </ScreenShell>
  );
}
