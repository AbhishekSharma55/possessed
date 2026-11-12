// At most 4 perception effects at once; priority fog > focus > ghost text > emotion grade (AGENTS.md §6).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export const MAX_ACTIVE_EFFECTS = 4;

/** Lower number = higher priority. */
export const EFFECT_PRIORITY = {
  fog: 0,
  focus: 1,
  ghostText: 2,
  emotionGrade: 3,
  inspectOutline: 4,
  shatter: 5,
} as const;

type Request = { name: string; priority: number };

type Budget = {
  requests: Request[];
  add: (request: Request) => void;
  remove: (name: string) => void;
};

const BudgetContext = createContext<Budget | null>(null);

export function EffectsBudgetProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<Request[]>([]);
  // Stable callbacks: consumers list them as effect dependencies.
  const add = useCallback(
    (request: Request) =>
      setRequests((current) => (current.some((r) => r.name === request.name) ? current : [...current, request])),
    [],
  );
  const remove = useCallback(
    (name: string) =>
      setRequests((current) => (current.some((r) => r.name === name) ? current.filter((r) => r.name !== name) : current)),
    [],
  );
  const value = useMemo<Budget>(() => ({ requests, add, remove }), [requests, add, remove]);
  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
}

/** Pure ranking: which effect names are active for a set of requests. */
export function activeEffects(requests: readonly Request[]): Set<string> {
  return new Set(
    [...requests]
      .sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name))
      .slice(0, MAX_ACTIVE_EFFECTS)
      .map((r) => r.name),
  );
}

/**
 * Registers an effect while `wanted` is true and returns whether it may render.
 * Without a provider (tests), every effect is allowed.
 */
export function useEffectSlot(name: string, priority: number, wanted = true): boolean {
  const budget = useContext(BudgetContext);
  const add = budget?.add;
  const remove = budget?.remove;

  useEffect(() => {
    if (!wanted || add === undefined || remove === undefined) return;
    add({ name, priority });
    return () => remove(name);
  }, [name, priority, wanted, add, remove]);

  if (budget === null) return wanted;
  return wanted && activeEffects(budget.requests).has(name);
}
