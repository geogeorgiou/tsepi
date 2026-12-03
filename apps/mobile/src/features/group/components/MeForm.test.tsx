import { screen } from "@testing-library/react-native";
import { groupOf, memberId, renderWithTsepi, seedLisbon, WithGroup } from "#test/renderWithTsepi";
import { MeForm } from "./MeForm";

describe("MeForm", () => {
  it("sets me to the picked person", async () => {
    const { user, saved, state } = await renderWithTsepi(
      <WithGroup>{(group) => <MeForm group={group} />}</WithGroup>,
      { seed: seedLisbon() },
    );
    expect(screen.getByText("Who are you in this group?")).toBeOnTheScreen();
    await user.press(screen.getByRole("button", { name: "Cleo" }));
    expect(groupOf(saved()).meId).toBe(memberId(state, "g", "Cleo"));
  });
});
