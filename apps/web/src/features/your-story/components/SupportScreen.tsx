// Shown instead of a scene when the story touches something painful (Req 2.1). Calm, no game styling.
import { Button, Panel, Text } from "@/design-system";
import { copy } from "../copy";
import type { SupportResource } from "../hooks/use-generate-scene";
import styles from "./SupportScreen.module.css";

type SupportScreenProps = {
  message: string;
  resources: readonly SupportResource[];
  onBack: () => void;
};

export function SupportScreen({ message, resources, onBack }: SupportScreenProps) {
  return (
    <Panel role="region" aria-live="polite">
      <div className={styles.stack}>
        <Text size="lg">{message}</Text>
        <ul className={styles.list}>
          {resources.map((resource) => (
            <li key={resource.url}>
              <a href={resource.url} target="_blank" rel="noopener noreferrer">
                {resource.label}
              </a>
            </li>
          ))}
        </ul>
        <div>
          <Button variant="secondary" onClick={onBack}>
            {copy.supportBack}
          </Button>
        </div>
      </div>
    </Panel>
  );
}
