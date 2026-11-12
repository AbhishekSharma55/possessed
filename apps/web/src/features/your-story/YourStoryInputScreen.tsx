// Your Story mode input (F9): disclaimer first (Req 1.1), the form, a themed loading state, the
// support screen, and errors that keep the user's text (Req 1.3).
import { useState } from "react";
import { Button, Heading, Panel, ScreenShell, Stack, Text, cx } from "@/design-system";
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
  const [draft, setDraft] = useState<StoryDraft>({ description: "", people: Array.from({ length: PEOPLE_MIN }, () => "") });

  return (
    <ScreenShell label={copy.screenLabel} width="narrow" align="start">
      <Stack gap={6}>
        <Heading level={1} display>
          {copy.title}
        </Heading>
        <Panel density="compact">
          <Text tone="accent">{copy.disclaimer}</Text>
        </Panel>

        {state.status === "support" ? (
          <SupportScreen message={state.message} resources={state.resources} onBack={reset} />
        ) : (
          <>
            <Text tone="muted">{copy.intro}</Text>
            <StoryForm draft={draft} onChange={setDraft} onSubmit={(d) => void generate(d)} disabled={state.status === "loading"} />
            {state.status === "loading" && (
              <Text role="status" className={cx(styles.loading, !calm && styles.breathe)}>
                {copy.loading}
              </Text>
            )}
            {state.status === "error" && (
              <Text role="alert" tone="accent">
                {state.message}
              </Text>
            )}
          </>
        )}

        <div>
          <Button variant="ghost" onClick={() => setMode("title")}>
            {copy.back}
          </Button>
        </div>
      </Stack>
    </ScreenShell>
  );
}
