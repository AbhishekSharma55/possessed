// "Scene completed" flag. Wraps localStorage in try/catch; storage can be injected for tests.

export type KeyValueStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

const KEY_PREFIX = "possessed:completed:";

// undefined = use the browser's localStorage when available; null = no storage at all.
let override: KeyValueStorage | null | undefined;

/** For tests: inject a storage, `null` for "no storage", or `undefined` to restore the default. */
export function setCompletionStorage(storage: KeyValueStorage | null | undefined): void {
  override = storage;
}

export function createMemoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

function resolveStorage(): KeyValueStorage | null {
  if (override !== undefined) {
    return override;
  }
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function completionKey(sceneId: string): string {
  return `${KEY_PREFIX}${sceneId}`;
}

/** Saves the flag. Never throws: private mode or a full quota just means no flag. */
export function markSceneCompleted(sceneId: string): void {
  try {
    resolveStorage()?.setItem(completionKey(sceneId), "true");
  } catch {
    // Storage unavailable or full. Completion is a convenience, not a requirement.
  }
}

export function isSceneCompleted(sceneId: string): boolean {
  try {
    return resolveStorage()?.getItem(completionKey(sceneId)) === "true";
  } catch {
    return false;
  }
}
