// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useGameStore } from "@/state/store";
import fewShot from "../../../../../services/scene-ai/src/prompts/few-shot-empty-chair.json";
import { renderWithProviders } from "../../test-utils";
import { resetGameStore } from "@/state/store";
import { copy } from "./copy";
import { validateDraft } from "./story-form";
import { YourStoryInputScreen } from "./YourStoryInputScreen";

const s = () => useGameStore.getState();
const STORY = "My friend left my party early without saying goodbye and I think she was upset with me.";

function respond(body: unknown): typeof fetch {
  return vi.fn(async () => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } }));
}

function fillForm(description = STORY, people = ["Asha", "Ben"]) {
  fireEvent.change(screen.getByLabelText(copy.descriptionLabel), { target: { value: description } });
  people.forEach((name, i) => {
    fireEvent.change(screen.getByLabelText(copy.personLabel(i + 1)), { target: { value: name } });
  });
}

describe("validateDraft (mirrors the service, Req 1.2)", () => {
  const ok = { description: "x".repeat(20), people: ["A", "B"] };
  it.each([
    ["19 characters", { ...ok, description: "x".repeat(19) }, "too-short"],
    ["801 characters", { ...ok, description: "x".repeat(801) }, "too-long"],
    ["1 person", { ...ok, people: ["A", ""] }, "people-count"],
    ["5 people", { ...ok, people: ["A", "B", "C", "D", "E"] }, "people-count"],
    ["duplicate names", { ...ok, people: ["Asha", "asha"] }, "people-unique"],
    ["a 41-character name", { ...ok, people: ["A", "x".repeat(41)] }, "name-too-long"],
  ])("rejects %s", (_, draft, error) => {
    expect(validateDraft(draft)).toBe(error);
  });

  it("accepts 20 and 800 characters with 2 or 4 people", () => {
    expect(validateDraft(ok)).toBeNull();
    expect(validateDraft({ description: "x".repeat(800), people: ["A", "B", "C", "D"] })).toBeNull();
  });
});

describe("YourStoryInputScreen", () => {
  beforeEach(() => {
    resetGameStore();
    s().setMode("your-story-input");
  });

  it("shows the disclaimer before the form (Req 1.1)", () => {
    renderWithProviders(<YourStoryInputScreen fetchImpl={respond({})} />);
    const disclaimer = screen.getByText(copy.disclaimer);
    const form = screen.getByLabelText(copy.descriptionLabel);
    expect(disclaimer.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("blocks a too-short description without calling the service", () => {
    const fetchImpl = respond({});
    renderWithProviders(<YourStoryInputScreen fetchImpl={fetchImpl} />);
    fillForm("Too short.");
    fireEvent.click(screen.getByRole("button", { name: copy.submit }));
    expect(screen.getByRole("alert").textContent).toBe(copy.tooShort(20));
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("keeps the user's text after a service error (Req 1.3)", async () => {
    renderWithProviders(<YourStoryInputScreen fetchImpl={respond({ type: "error", message: "The ghost is resting." })} />);
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: copy.submit }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("The ghost is resting."));
    expect((screen.getByLabelText(copy.descriptionLabel) as HTMLTextAreaElement).value).toBe(STORY);
    expect((screen.getByLabelText(copy.personLabel(1)) as HTMLInputElement).value).toBe("Asha");
  });

  it("keeps the text when the network fails", async () => {
    const failing: typeof fetch = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    renderWithProviders(<YourStoryInputScreen fetchImpl={failing} />);
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: copy.submit }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe(copy.networkError));
    expect((screen.getByLabelText(copy.descriptionLabel) as HTMLTextAreaElement).value).toBe(STORY);
  });

  it("shows the support screen with resources, and Back returns to the kept text (Req 2.1)", async () => {
    const resources = [{ label: "Find a helpline", url: "https://findahelpline.com" }];
    renderWithProviders(
      <YourStoryInputScreen fetchImpl={respond({ type: "support", message: "You are not alone.", resources })} />,
    );
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: copy.submit }));
    const link = await screen.findByRole("link", { name: "Find a helpline" });
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(screen.getByText("You are not alone.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: copy.supportBack }));
    expect((screen.getByLabelText(copy.descriptionLabel) as HTMLTextAreaElement).value).toBe(STORY);
  });

  it("loads a valid generated scene and enters ghost view", async () => {
    // The service's few-shot example is a real generated scene (2–4 key assumptions, registry assets).
    renderWithProviders(<YourStoryInputScreen fetchImpl={respond({ type: "scene", scene: fewShot })} />);
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: copy.submit }));
    await waitFor(() => expect(s().mode).toBe("ghost"));
    expect(s().scene?.source).toBe("generated");
  });

  it("rejects an invalid scene from the service and keeps the text", async () => {
    renderWithProviders(<YourStoryInputScreen fetchImpl={respond({ type: "scene", scene: { title: "broken" } })} />);
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: copy.submit }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe(copy.invalidScene));
    expect(s().scene).toBeNull();
    expect(s().mode).toBe("your-story-input");
  });

  it("can add and remove people within 2–4", () => {
    renderWithProviders(<YourStoryInputScreen fetchImpl={respond({})} />);
    expect(screen.queryByRole("button", { name: copy.removePerson(1) })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: copy.addPerson }));
    fireEvent.click(screen.getByRole("button", { name: copy.addPerson }));
    expect(screen.getByLabelText(copy.personLabel(4))).toBeTruthy();
    expect(screen.queryByRole("button", { name: copy.addPerson })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: copy.removePerson(4) }));
    expect(screen.queryByLabelText(copy.personLabel(4))).toBeNull();
  });

  it("Back returns to the title screen", () => {
    renderWithProviders(<YourStoryInputScreen fetchImpl={respond({})} />);
    fireEvent.click(screen.getByRole("button", { name: copy.back }));
    expect(s().mode).toBe("title");
  });
});
