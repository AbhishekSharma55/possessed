import { useId, useState, type FormEvent } from "react";
import { Button, Text } from "@/design-system";
import { copy } from "../copy";
import {
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  NAME_MAX,
  PEOPLE_MAX,
  PEOPLE_MIN,
  validateDraft,
  type StoryDraft,
  type StoryFormError,
} from "../story-form";
import styles from "./StoryForm.module.css";

type StoryFormProps = {
  draft: StoryDraft;
  onChange: (draft: StoryDraft) => void;
  onSubmit: (draft: StoryDraft) => void;
  disabled: boolean;
};

function errorText(error: StoryFormError): string {
  switch (error) {
    case "too-short":
      return copy.tooShort(DESCRIPTION_MIN);
    case "too-long":
      return copy.tooLong(DESCRIPTION_MAX);
    case "people-count":
      return copy.needPeople(PEOPLE_MIN, PEOPLE_MAX);
    case "people-unique":
      return copy.uniquePeople;
    case "name-too-long":
      return copy.nameTooLong(NAME_MAX);
  }
}

export function StoryForm({ draft, onChange, onSubmit, disabled }: StoryFormProps) {
  const descriptionId = useId();
  const counterId = useId();
  const errorId = useId();
  const [showError, setShowError] = useState(false);
  const error = validateDraft(draft);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (error !== null) {
      setShowError(true);
      return;
    }
    onSubmit(draft);
  };

  const setPerson = (index: number, value: string) =>
    onChange({ ...draft, people: draft.people.map((p, i) => (i === index ? value : p)) });

  return (
    <form className={styles.form} onSubmit={submit} noValidate aria-describedby={showError && error !== null ? errorId : undefined}>
      <div className={styles.group}>
        <label htmlFor={descriptionId} className={styles.label}>
          {copy.descriptionLabel}
        </label>
        <textarea
          id={descriptionId}
          className={styles.input}
          rows={6}
          maxLength={DESCRIPTION_MAX}
          value={draft.description}
          aria-describedby={counterId}
          disabled={disabled}
          onChange={(event) => onChange({ ...draft, description: event.target.value })}
        />
        <Text size="sm" tone="muted" id={counterId}>
          {copy.descriptionHint(draft.description.trim().length, DESCRIPTION_MIN, DESCRIPTION_MAX)}
        </Text>
      </div>

      <fieldset className={styles.fieldset} disabled={disabled}>
        <legend className={styles.label}>{copy.peopleLabel}</legend>
        <div className={styles.group}>
          {draft.people.map((person, index) => (
            <div className={styles.row} key={index}>
              <input
                className={styles.input}
                aria-label={copy.personLabel(index + 1)}
                maxLength={NAME_MAX}
                value={person}
                onChange={(event) => setPerson(index, event.target.value)}
              />
              {draft.people.length > PEOPLE_MIN && (
                <Button
                  variant="ghost"
                  aria-label={copy.removePerson(index + 1)}
                  onClick={() => onChange({ ...draft, people: draft.people.filter((_, i) => i !== index) })}
                >
                  ×
                </Button>
              )}
            </div>
          ))}
          {draft.people.length < PEOPLE_MAX && (
            <Button variant="ghost" onClick={() => onChange({ ...draft, people: [...draft.people, ""] })}>
              {copy.addPerson}
            </Button>
          )}
        </div>
      </fieldset>

      {showError && error !== null && (
        <p id={errorId} role="alert" className={styles.error}>
          {errorText(error)}
        </p>
      )}

      <Button type="submit" variant="primary" disabled={disabled}>
        {copy.submit}
      </Button>
    </form>
  );
}
