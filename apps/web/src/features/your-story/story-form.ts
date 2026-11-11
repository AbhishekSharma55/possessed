// Form rules for Your Story mode. Mirrors the service's request validation (Req 1.2).

export const DESCRIPTION_MIN = 20;
export const DESCRIPTION_MAX = 800;
export const PEOPLE_MIN = 2;
export const PEOPLE_MAX = 4;
export const NAME_MAX = 40;

export type StoryDraft = { description: string; people: string[] };

export type StoryFormError = "too-short" | "too-long" | "people-count" | "people-unique" | "name-too-long";

/** Returns the first problem with the draft, or null when it can be sent. */
export function validateDraft(draft: StoryDraft): StoryFormError | null {
  const length = draft.description.trim().length;
  if (length < DESCRIPTION_MIN) return "too-short";
  if (length > DESCRIPTION_MAX) return "too-long";
  const names = draft.people.map((p) => p.trim()).filter((p) => p !== "");
  if (names.length < PEOPLE_MIN || names.length > PEOPLE_MAX) return "people-count";
  if (names.some((n) => n.length > NAME_MAX)) return "name-too-long";
  if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) return "people-unique";
  return null;
}

/** The request body sent to POST /api/generate-scene. */
export function toRequestBody(draft: StoryDraft): { description: string; people: string[] } {
  return {
    description: draft.description.trim(),
    people: draft.people.map((p) => p.trim()).filter((p) => p !== ""),
  };
}
