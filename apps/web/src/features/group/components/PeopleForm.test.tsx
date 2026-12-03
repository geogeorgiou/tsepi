import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { groupOf, memberId, renderWithTsepi, WithGroup } from "#test/renderWithTsepi";
import { type Seed, seedLisbon, seedLisbonOwing } from "@tsepi/core/fixtures";
import { PeopleForm } from "./PeopleForm";

async function renderForm(seed: Seed = seedLisbon()) {
  const r = renderWithTsepi(<WithGroup>{(group) => <PeopleForm group={group} />}</WithGroup>, {
    seed,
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

  it("won't remove a person an expense refers to", async () => {
    await renderForm(seedLisbonOwing);
    expect(screen.queryByRole("button", { name: "Remove Ana" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove Ben" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Cleo" })).toBeInTheDocument();
  });
});
