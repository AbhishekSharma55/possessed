// Your Story mode input (F9): disclaimer first (Req 1.1), the form, a themed loading state, the
// support screen, and errors that keep the user's text (Req 1.3).
import { useState } from "react";
import { Button, Heading, Panel, ScreenShell, Text } from "@/design-system";
import { useCalmMode } from "@/world/core";
import { useGameStore } from "@/state/store";
import { StoryForm } from "./components/StoryForm";
import { SupportScreen } from "./components/SupportScreen";
import { copy } from "./copy";
import { useGenerateScene } from "./hooks/use-generate-scene";
import { PEOPLE_MIN, type StoryDraft } from "./story-form";
import styles from "./YourStoryInputScreen.module.css";

type YourStoryInputScreenProps = {
  /** For tests: replaces the network call. */
  fetchImpl?: typeof fetch;
};

export function YourStoryInputScreen({ fetchImpl }: YourStoryInputScreenProps) {
  const setMode = useGameStore((s) => s.setMode);
  const calm = useCalmMode();
  const { state, generate, reset } = useGenerateScene(fetchImpl);
  const [draft, setDraft] = useState<StoryDraft>({
    description: "",
    people: Array.from({ length: PEOPLE_MIN }, () => ""),
  });

  return (
    <ScreenShell label={copy.screenLabel} width="narrow">
      <div className={styles.stack}>
        <Heading level={1} variant="title">
          {copy.title}
        </Heading>
        <Panel padding="sm">
          <p className={styles.accent}>{copy.disclaimer}</p>
        </Panel>

        {state.status === "support" ? (
          <SupportScreen message={state.message} resources={state.resources} onBack={reset} />
        ) : (
          <>
            <Text tone="muted">{copy.intro}</Text>
            <StoryForm
              draft={draft}
              onChange={setDraft}
              onSubmit={(d) => void generate(d)}
              disabled={state.status === "loading"}
            />
            {state.status === "loading" && (
              <p role="status" className={calm ? styles.loading : `${styles.loading} ${styles.breathe}`}>
                {copy.loading}
              </p>
            )}
            {state.status === "error" && (
              <p role="alert" className={styles.accent}>
                {state.message}
              </p>
            )}
          </>
        )}

        <div>
          <Button variant="ghost" onClick={() => setMode("title")}>
            {copy.back}
          </Button>
        </div>
      </div>
    </ScreenShell>
  );
}
