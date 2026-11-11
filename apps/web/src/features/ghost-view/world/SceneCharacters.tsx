// Every character as a frozen mannequin. Possessable in ghost view; the possessed one is hidden.
import { CharacterFigure } from "@/world/core";
import { selectMode, selectPossessedId, selectScene } from "@/state/selectors";
import { useGameStore } from "@/state/store";

export function SceneCharacters() {
  const scene = useGameStore(selectScene);
  const mode = useGameStore(selectMode);
  const possessedId = useGameStore(selectPossessedId);
  const requestPossession = useGameStore((s) => s.requestPossession);

  if (scene === null) return null;
  const canPossess = mode === "ghost" || mode === "possessed";

  return (
    <>
      {scene.characters
        .filter((c) => c.id !== possessedId)
        .map((c) => (
          <CharacterFigure
            key={c.id}
            name={c.name}
            tagline={c.tagline}
            modelKey={c.modelKey}
            pose={c.pose}
            position={c.position}
            possessable={canPossess}
            onSelect={canPossess ? () => requestPossession(c.id) : undefined}
          />
        ))}
    </>
  );
}
