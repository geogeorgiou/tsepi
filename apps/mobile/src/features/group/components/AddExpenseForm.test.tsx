import { screen } from "@testing-library/react-native";
import { groupOf, memberId, renderWithTsepi, seedLisbon, WithGroup } from "#test/renderWithTsepi";
import { AddExpenseForm } from "./AddExpenseForm";

const renderForm = (seed: Parameters<typeof seedLisbon>[0], onAdded = jest.fn()) =>
  renderWithTsepi(
    <WithGroup>{(group) => <AddExpenseForm group={group} onAdded={onAdded} />}</WithGroup>,
    { seed: seedLisbon(seed) },
  );

describe("AddExpenseForm", () => {
  it("adds an expense paid by me and split between everyone by default", async () => {
    const onAdded = jest.fn();
    const { user, saved, state } = await renderForm({ me: "Ana" }, onAdded);

    const submit = screen.getByRole("button", { name: "Add expense" });
    expect(submit).toBeDisabled();
    await user.type(screen.getByLabelText("What for?"), "Dinner");
    await user.type(screen.getByLabelText("Amount (EUR)"), "30");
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
    const { user, saved, state } = await renderForm({ me: "Ana" });
    await user.type(screen.getByLabelText("What for?"), "Taxi");
    await user.type(screen.getByLabelText("Amount (EUR)"), "12");
    await user.press(screen.getByRole("button", { name: "✓ Cleo" }));
    await user.press(screen.getByRole("button", { name: "Add expense" }));

    expect(groupOf(saved()).expenses[0]!.splitAmong).toEqual(
      ["Ana", "Ben"].map((n) => memberId(state, "g", n)),
    );
  });

  it("asks for a category when the group tracks categories", async () => {
    await renderForm({ trackCategories: true });
    expect(screen.getByRole("button", { name: "Category" })).toBeOnTheScreen();
  });

  it("does not ask for a category when the group does not track them", async () => {
    await renderForm({ trackCategories: false });
    expect(screen.queryByRole("button", { name: "Category" })).not.toBeOnTheScreen();
  });
});
