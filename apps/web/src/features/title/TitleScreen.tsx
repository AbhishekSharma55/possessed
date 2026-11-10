// TODO(A1): placeholder. Replace with the real title + onboarding screen.
// Until then it shows the design-system specimen so Person B can see every token.
import type { CSSProperties } from "react";
import { copy } from "./copy";
import styles from "./TitleScreen.module.css";

const COLOUR_TOKENS = [
  "--void",
  "--void-raised",
  "--mist",
  "--bone",
  "--candle",
  "--ecto",
  "--curse",
  "--truth",
  "--emotion-hurt",
  "--emotion-distracted",
  "--emotion-happy",
  "--emotion-uneasy",
  "--emotion-defensive",
  "--emotion-anxious",
] as const;

const FONT_SAMPLES = [
  { token: "--font-title", sample: copy.fontTitleSample },
  { token: "--font-ui", sample: copy.fontUiSample },
  { token: "--font-ghost", sample: copy.fontGhostSample },
  { token: "--font-evidence", sample: copy.fontEvidenceSample },
] as const;

const SPACE_TOKENS = [
  "--space-1",
  "--space-2",
  "--space-3",
  "--space-4",
  "--space-6",
  "--space-8",
  "--space-12",
  "--space-16",
] as const;

/** Inline custom property pointing at a token. Data-driven, never a raw value. */
function tokenVar(name: string, token: string): CSSProperties {
  return { [name]: `var(${token})` } as CSSProperties;
}

export function TitleScreen() {
  return (
    <main className={styles.screen}>
      <h1 className={styles.hero}>{copy.specimenHeading}</h1>
      <p className={styles.intro}>{copy.specimenIntro}</p>

      <section aria-labelledby="specimen-colour">
        <h2 id="specimen-colour" className={styles.sectionHeading}>
          {copy.coloursHeading}
        </h2>
        <ul className={styles.swatches}>
          {COLOUR_TOKENS.map((token) => (
            <li key={token} className={styles.swatch} style={tokenVar("--swatch", token)}>
              <code>{token}</code>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="specimen-type">
        <h2 id="specimen-type" className={styles.sectionHeading}>
          {copy.typeHeading}
        </h2>
        <ul className={styles.fonts}>
          {FONT_SAMPLES.map(({ token, sample }) => (
            <li key={token}>
              <code>{token}</code>
              <p className={styles.fontSample} style={tokenVar("--sample-font", token)}>
                {sample}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="specimen-space">
        <h2 id="specimen-space" className={styles.sectionHeading}>
          {copy.spaceHeading}
        </h2>
        <ul className={styles.spaces}>
          {SPACE_TOKENS.map((token) => (
            <li key={token} className={styles.space}>
              <span className={styles.spaceBar} style={tokenVar("--bar", token)} />
              <code>{token}</code>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
