// TODO(A1): placeholder. Replace with the real title + onboarding screen.
// Until then it shows the design-system specimen so Person B can see every token
// and primitive.
import type { CSSProperties } from "react";
import {
  BookIcon,
  Button,
  CalmIcon,
  CloseIcon,
  EyeIcon,
  Heading,
  HelpIcon,
  IconButton,
  Kbd,
  MuteIcon,
  Text,
  UnmuteIcon,
} from "@/design-system";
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

const ICONS = [
  { label: copy.iconMute, icon: <MuteIcon /> },
  { label: copy.iconUnmute, icon: <UnmuteIcon /> },
  { label: copy.iconCalm, icon: <CalmIcon /> },
  { label: copy.iconHelp, icon: <HelpIcon /> },
  { label: copy.iconBook, icon: <BookIcon /> },
  { label: copy.iconClose, icon: <CloseIcon /> },
  { label: copy.iconEye, icon: <EyeIcon /> },
] as const;

/** Inline custom property pointing at a token. Data-driven, never a raw value. */
function tokenVar(name: string, token: string): CSSProperties {
  return { [name]: `var(${token})` } as CSSProperties;
}

export function TitleScreen() {
  return (
    <main className={styles.screen}>
      <header className={styles.header}>
        <Heading level={1} variant="title">
          {copy.specimenHeading}
        </Heading>
        <Text tone="muted">{copy.specimenIntro}</Text>
      </header>

      <section aria-labelledby="specimen-colour">
        <Heading level={2} id="specimen-colour" className={styles.sectionHeading}>
          {copy.coloursHeading}
        </Heading>
        <ul className={styles.swatches}>
          {COLOUR_TOKENS.map((token) => (
            <li key={token} className={styles.swatch} style={tokenVar("--swatch", token)}>
              <code>{token}</code>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="specimen-type">
        <Heading level={2} id="specimen-type" className={styles.sectionHeading}>
          {copy.typeHeading}
        </Heading>
        <ul className={styles.list}>
          {FONT_SAMPLES.map(({ token, sample }) => (
            <li key={token}>
              <Text as="span" tone="muted" size="sm">
                <code>{token}</code>
              </Text>
              <p className={styles.fontSample} style={tokenVar("--sample-font", token)}>
                {sample}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="specimen-space">
        <Heading level={2} id="specimen-space" className={styles.sectionHeading}>
          {copy.spaceHeading}
        </Heading>
        <ul className={styles.list}>
          {SPACE_TOKENS.map((token) => (
            <li key={token} className={styles.space}>
              <span className={styles.spaceBar} style={tokenVar("--bar", token)} />
              <Text as="span" size="sm" tone="muted">
                <code>{token}</code>
              </Text>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="specimen-buttons">
        <Heading level={2} id="specimen-buttons" className={styles.sectionHeading}>
          {copy.buttonsHeading}
        </Heading>
        <div className={styles.row}>
          <Button variant="primary" size="lg">
            {copy.buttonPrimaryLg}
          </Button>
          <Button variant="primary">{copy.buttonPrimary}</Button>
          <Button variant="secondary">{copy.buttonSecondary}</Button>
          <Button variant="ghost">{copy.buttonGhost}</Button>
          <Button variant="danger">{copy.buttonDanger}</Button>
          <Button disabled>{copy.buttonDisabled}</Button>
        </div>
        <div className={styles.row}>
          {ICONS.map(({ label, icon }) => (
            <IconButton key={label} label={label} icon={icon} />
          ))}
          <IconButton label={copy.iconMutePressed} icon={<MuteIcon />} pressed />
          <IconButton label={copy.iconHelpSecondary} icon={<HelpIcon />} variant="secondary" />
        </div>
        <Text>
          {copy.kbdHintBefore} <Kbd>Esc</Kbd> {copy.kbdHintMiddle} <Kbd>G</Kbd> {copy.kbdHintAfter}
        </Text>
      </section>
    </main>
  );
}
