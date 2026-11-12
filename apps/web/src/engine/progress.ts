// Player progress through one scene. Pure data plus immutable helpers; never mutated in place.

export type Progress = {
  collectedEvidenceIds: ReadonlySet<string>;
  exposedAssumptionIds: ReadonlySet<string>;
  visitedCharacterIds: ReadonlySet<string>;
};

export function emptyProgress(): Progress {
  return {
    collectedEvidenceIds: new Set<string>(),
    exposedAssumptionIds: new Set<string>(),
    visitedCharacterIds: new Set<string>(),
  };
}

function withAdded(set: ReadonlySet<string>, id: string): ReadonlySet<string> {
  if (set.has(id)) {
    return set;
  }
  return new Set([...set, id]);
}

/** Records that the player possessed `characterId`. Idempotent. */
export function markVisited(progress: Progress, characterId: string): Progress {
  const visitedCharacterIds = withAdded(progress.visitedCharacterIds, characterId);
  return visitedCharacterIds === progress.visitedCharacterIds
    ? progress
    : { ...progress, visitedCharacterIds };
}

/** Records that an assumption was exposed. Idempotent. */
export function exposeAssumption(progress: Progress, assumptionId: string): Progress {
  const exposedAssumptionIds = withAdded(progress.exposedAssumptionIds, assumptionId);
  return exposedAssumptionIds === progress.exposedAssumptionIds
    ? progress
    : { ...progress, exposedAssumptionIds };
}
