// The handcrafted Story mode scenes, in play order. Shared by the title and reflection screens.

export type CatalogueEntry = { id: string; title: string; url: string };

export const STORY_SCENES: readonly CatalogueEntry[] = [
  { id: "the-empty-chair", title: "The Empty Chair", url: "/scenes/scene-01-the-empty-chair.json" },
  { id: "the-group-project", title: "The Group Project", url: "/scenes/scene-02-the-group-project.json" },
];

/** The next Story mode scene after `sceneId`, or null at the end (and for generated scenes). */
export function nextStoryScene(sceneId: string | null): CatalogueEntry | null {
  const index = STORY_SCENES.findIndex((entry) => entry.id === sceneId);
  return index === -1 ? null : (STORY_SCENES[index + 1] ?? null);
}
