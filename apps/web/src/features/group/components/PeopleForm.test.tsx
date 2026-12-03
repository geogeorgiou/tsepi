import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { groupOf, memberId, renderWithTsepi, seedLisbon, WithGroup } from "#test/renderWithTsepi";
import { PeopleForm } from "./PeopleForm";

async function renderForm() {
  const r = renderWithTsepi(<WithGroup>{(group) => <PeopleForm group={group} />}</WithGroup>, {
    seed: seedLisbon({ me: "Ana" }),
  });
  await screen.findByLabelText("Name");
  return r;
}

const names = (state: Parameters<typeof groupOf>[0]) => groupOf(state).members.map((m) => m.name);

describe("PeopleForm", () => {
  it("adds a person", async () => {
    const { user, saved } = await renderForm();
    const add = screen.getByRole("button", { name: "Add" });
    expect(add).toBeDisabled();
    await user.type(screen.getByLabelText("Name"), "Dan");
    await user.click(add);
    expect(names(saved())).toEqual(["Ana", "Ben", "Cleo", "Dan"]);
  });

  it("removes a person", async () => {
    const { user, saved } = await renderForm();
    await user.click(screen.getByRole("button", { name: "Remove Cleo" }));
    expect(names(saved())).toEqual(["Ana", "Ben"]);
  });

  it("changes who is me", async () => {
    const { user, saved, state } = await renderForm();
    await user.click(
      within(screen.getByText("Ben").closest("li")!).getByRole("button", { name: "That's me" }),
    );
    expect(groupOf(saved()).meId).toBe(memberId(state, "g", "Ben"));
  });
});
