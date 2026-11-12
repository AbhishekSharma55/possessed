// Test helper: builds a small, fully valid Scene. Tests mutate a copy to break one thing.
import type { Scene } from "../index";

export function makeScene(overrides: Partial<Scene> = {}): Scene {
  const scene: Scene = {
    schemaVersion: "1.0.0",
    id: "the-test-room",
    title: "The test room",
    source: "story",
    setting: {
      roomTemplate: "generic-room",
      timeLabel: "8:12 PM",
      description: "A quiet room with a table and a door.",
    },
    frozenMoment: "Two people stand apart, each sure they know why.",
    characters: [
      {
        id: "riya",
        name: "Riya",
        tagline: "waiting by the door",
        modelKey: "mannequin-f-coat",
        pose: "standing-idle",
        position: [-1, 0, 1],
        belief: {
          eyeHeight: 1.6,
          lookAt: [0, 1, 0],
          emotion: "hurt",
          saw: [
            { objectId: "door", attention: "high" },
            { objectId: "note", attention: "low" },
          ],
          heard: [{ objectId: "door", clarity: "muffled", fragment: "not tonight" }],
          innerThought: "They did not even look at me.",
        },
      },
      {
        id: "arjun",
        name: "Arjun",
        tagline: "busy with a call",
        modelKey: "mannequin-m-casual",
        pose: "sitting-phone",
        position: [1, 0, -1],
        belief: {
          eyeHeight: 1.2,
          lookAt: [0, 1, 0],
          emotion: "distracted",
          saw: [{ objectId: "phone", attention: "high" }],
          heard: [{ objectId: "phone", clarity: "clear" }],
          innerThought: "I will explain after this call.",
        },
      },
    ],
    objects: [
      { id: "door", label: "Door", assetKey: "door", position: [-2, 0, 2], kind: "sound-source" },
      { id: "note", label: "Note", assetKey: "note", position: [0, 0.8, 0], kind: "prop" },
      { id: "phone", label: "Phone", assetKey: "phone", position: [1, 0.8, -1], kind: "prop" },
    ],
    evidence: [
      {
        id: "E1",
        objectId: "phone",
        visibleTo: ["arjun"],
        title: "The phone screen",
        text: "A call from the clinic, still connected.",
        iconKey: "phone",
      },
      {
        id: "E2",
        objectId: "note",
        visibleTo: ["riya"],
        title: "The folded note",
        text: "Dinner at eight. Sorry about earlier.",
        iconKey: "note",
      },
      {
        id: "E3",
        objectId: "door",
        visibleTo: ["riya", "arjun"],
        title: "The open door",
        text: "Left ajar for a long while.",
        iconKey: "door",
      },
    ],
    assumptions: [
      {
        id: "A1",
        heldBy: "riya",
        text: "Arjun is ignoring me on purpose.",
        anchorObjectId: "phone",
        exposedBy: ["E1", "E2"],
        reflection: "A call kept Arjun busy, and the note was meant for Riya.",
        importance: "key",
      },
      {
        id: "A2",
        heldBy: "arjun",
        text: "Riya does not want to talk.",
        anchorObjectId: "door",
        exposedBy: ["E3"],
        reflection: "The door was open because Riya was waiting.",
        importance: "optional",
      },
    ],
    curse: { requiredAssumptionIds: ["A1"] },
    trueTimeline: [
      { t: "8:00", description: "Arjun takes a call from the clinic." },
      { t: "8:12", description: "Riya arrives and sees him on the phone." },
    ],
    reflection: {
      intro: "Each of them held part of the story.",
      closing: "Seeing through another view changes what you assume.",
    },
  };
  return { ...cloneJson(scene), ...overrides };
}

/** Deep copy for JSON-safe data (the lib target has no structuredClone). */
export function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
