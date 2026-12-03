import { screen } from "@testing-library/react-native";
import { groupOf, memberId, renderWithTsepi, seedLisbon, WithGroup } from "#test/renderWithTsepi";
import { PeopleForm } from "./PeopleForm";

const renderForm = () =>
  renderWithTsepi(<WithGroup>{(group) => <PeopleForm group={group} />}</WithGroup>, {
    seed: seedLisbon({ me: "Ana" }),
  });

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
});
