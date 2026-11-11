// @vitest-environment node
import { describe, expect, it } from "vitest";
import { allocateEffectSlots, type EffectPriority, type EffectSlotRequest } from "./effects-budget";

function requests(...priorities: EffectPriority[]): EffectSlotRequest[] {
  return priorities.map((priority, order) => ({ id: `${priority}-${order}`, priority, order }));
}

const ids = (list: EffectSlotRequest[]) => list.map((request) => request.id);

describe("allocateEffectSlots", () => {
  it("never allocates more than 4 slots by default", () => {
    const result = allocateEffectSlots(
      requests("other", "emotion-grade", "ghost-text", "focus", "fog", "other"),
    );
    expect(result).toHaveLength(4);
  });

  it("orders by fog > focus > ghost text > emotion grade > other", () => {
    const result = allocateEffectSlots(
      requests("other", "emotion-grade", "ghost-text", "focus", "fog"),
    );
    expect(result.map((request) => request.priority)).toEqual([
      "fog",
      "focus",
      "ghost-text",
      "emotion-grade",
    ]);
  });

  it("breaks ties by registration order", () => {
    const result = allocateEffectSlots(requests("other", "other", "other"));
    expect(ids(result)).toEqual(["other-0", "other-1", "other-2"]);
  });

  it("promotes the next request when a slot is removed", () => {
    const all = requests("fog", "focus", "ghost-text", "emotion-grade", "other");
    expect(ids(allocateEffectSlots(all))).not.toContain("other-4");

    const withoutFocus = all.filter((request) => request.priority !== "focus");
    expect(ids(allocateEffectSlots(withoutFocus))).toEqual([
      "fog-0",
      "ghost-text-2",
      "emotion-grade-3",
      "other-4",
    ]);
  });

  it("respects a custom max and does not mutate its input", () => {
    const input = requests("other", "fog");
    const copy = [...input];
    expect(ids(allocateEffectSlots(input, 1))).toEqual(["fog-1"]);
    expect(allocateEffectSlots(input, 0)).toEqual([]);
    expect(input).toEqual(copy);
  });
});
