import { screen } from "@testing-library/react-native";
import { groupOf, memberId, renderWithTsepi, WithGroup } from "#test/renderWithTsepi";
import { type Seed, seedLisbon, seedLisbonOwing } from "@tsepi/core/fixtures";
import { PeopleForm } from "./PeopleForm";

const renderForm = (seed: Seed = seedLisbon()) =>
  renderWithTsepi(<WithGroup>{(group) => <PeopleForm group={group} />}</WithGroup>, { seed });

const names = (state: Parameters<typeof groupOf>[0]) => groupOf(state).members.map((m) => m.name);

describe("PeopleForm", () => {
  it("adds a person", async () => {
    const { user, saved } = await renderForm();
    const add = screen.getByRole("button", { name: "Add" });
    expect(add).toBeDisabled();
    await user.type(screen.getByLabelText("Name"), "Dan");
    await user.press(add);
    expect(names(saved())).toEqual(["Ana", "Ben", "Cleo", "Dan"]);
  });

  it("removes a person", async () => {
    const { user, saved } = await renderForm();
    await user.press(screen.getByRole("button", { name: "Remove Cleo" }));
    expect(names(saved())).toEqual(["Ana", "Ben"]);
  });

  it("changes who is me", async () => {
    const { user, saved, state } = await renderForm();
    expect(screen.queryByRole("button", { name: "Ana is me" })).not.toBeOnTheScreen();
    await user.press(screen.getByRole("button", { name: "Ben is me" }));
    expect(groupOf(saved()).meId).toBe(memberId(state, "g", "Ben"));
  });

  it("won't remove a person an expense refers to", async () => {
    await renderForm(seedLisbonOwing);
    expect(screen.queryByRole("button", { name: "Remove Ana" })).not.toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Remove Ben" })).not.toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Remove Cleo" })).toBeOnTheScreen();
  });
});
