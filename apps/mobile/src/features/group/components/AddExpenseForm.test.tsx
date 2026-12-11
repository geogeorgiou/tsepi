import { screen } from "@testing-library/react-native";
import { groupOf, memberId, renderWithTsepi, WithGroup } from "#test/renderWithTsepi";
import { type Seed, seedLisbon } from "@tsepi/core/fixtures";
import { AddExpenseForm } from "./AddExpenseForm";

const renderForm = (seed: Seed = seedLisbon(), onAdded = jest.fn()) =>
  renderWithTsepi(
    <WithGroup>{(group) => <AddExpenseForm group={group} onAdded={onAdded} />}</WithGroup>,
    { seed },
  );

const withoutCategories: Seed = (dispatch) => {
  seedLisbon()(dispatch);
  dispatch({ type: "setTrackCategories", groupId: "g", enabled: false });
};

describe("AddExpenseForm", () => {
  it("adds an expense paid by me and split between everyone by default", async () => {
    const onAdded = jest.fn();
    const { user, saved, state } = await renderForm(seedLisbon(), onAdded);

    const submit = screen.getByRole("button", { name: "Add expense" });
    expect(submit).toBeDisabled();
    await user.paste(screen.getByLabelText("What for?"), "Dinner");
    await user.paste(screen.getByLabelText("Amount (EUR)"), "30");
    await user.press(submit);

    const ids = ["Ana", "Ben", "Cleo"].map((n) => memberId(state, "g", n));
    expect(groupOf(saved()).expenses).toEqual([
      expect.objectContaining({
        description: "Dinner",
        amountCents: 3000,
        paidBy: ids[0],
        splitAmong: ids,
      }),
    ]);
    expect(onAdded).toHaveBeenCalledTimes(1);
  });

  it("splits only between the people left selected", async () => {
    const { user, saved, state } = await renderForm();
    await user.paste(screen.getByLabelText("What for?"), "Taxi");
    await user.paste(screen.getByLabelText("Amount (EUR)"), "12");
    await user.press(screen.getByRole("button", { name: "Cleo", selected: true }));
    await user.press(screen.getByRole("button", { name: "Add expense" }));

    expect(groupOf(saved()).expenses[0]!.splitAmong).toEqual(
      ["Ana", "Ben"].map((n) => memberId(state, "g", n)),
    );
  });

  it("asks for a category when the group tracks categories", async () => {
    await renderForm();
    expect(screen.getByRole("button", { name: "Category" })).toBeOnTheScreen();
  });

  it("does not ask for a category when the group does not track them", async () => {
    await renderForm(withoutCategories);
    expect(screen.queryByRole("button", { name: "Category" })).not.toBeOnTheScreen();
  });

  it("won't add an expense split with only one person", async () => {
    const { user, saved } = await renderForm();
    const submit = screen.getByRole("button", { name: "Add expense" });
    await user.paste(screen.getByLabelText("Amount (EUR)"), "10");
    await user.press(screen.getByRole("button", { name: "Ben", selected: true }));
    await user.press(screen.getByRole("button", { name: "Cleo", selected: true }));
    expect(screen.getByText("Pick at least 2 people to split with")).toBeOnTheScreen();
    expect(submit).toBeDisabled();
    await user.press(submit);
    expect(groupOf(saved()).expenses).toHaveLength(0);

    await user.press(screen.getByRole("button", { name: "Ben", selected: false }));
    expect(screen.queryByText("Pick at least 2 people to split with")).not.toBeOnTheScreen();
    expect(submit).toBeEnabled();
  });

  it("won't add with nobody to split with", async () => {
    const { user } = await renderForm();
    await user.paste(screen.getByLabelText("Amount (EUR)"), "10");
    for (const name of ["You", "Ben", "Cleo"]) {
      await user.press(screen.getByRole("button", { name, selected: true }));
    }
    expect(screen.getByText("Pick at least 2 people to split with")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Add expense" })).toBeDisabled();
  });

  it("won't add with an invalid amount", async () => {
    const { user } = await renderForm();
    await user.paste(screen.getByLabelText("Amount (EUR)"), "abc");
    expect(screen.getByText("Enter a valid amount")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Add expense" })).toBeDisabled();
  });

  it("files an expense under a custom category typed into Other", async () => {
    const { user, saved } = await renderForm();
    await user.press(screen.getByRole("button", { name: "Category" }));
    await user.press(screen.getByRole("button", { name: "Other" }));
    await user.paste(screen.getByLabelText("Custom category"), "Transport");
    await user.paste(screen.getByLabelText("What for?"), "Taxi");
    await user.paste(screen.getByLabelText("Amount (EUR)"), "12");
    await user.press(screen.getByRole("button", { name: "Add expense" }));

    const group = groupOf(saved());
    expect(group.expenses[0]).toMatchObject({ description: "Taxi", category: "Transport" });
    expect(group.categories).toContain("Transport");
  });
});
