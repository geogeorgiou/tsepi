import { screen } from "@testing-library/react-native";
import { groupOf, renderWithTsepi, type SeedDispatch, WithGroup } from "#test/renderWithTsepi";
import { DeleteExpenseForm } from "./DeleteExpenseForm";

const dinnerPaidByAna = (dispatch: SeedDispatch) => {
  const s = dispatch({
    type: "createGroup",
    id: "g",
    name: "Lisbon trip",
    memberNames: ["Ana", "Ben", "Cleo"],
    me: "Ana",
  });
  const ids = groupOf(s).members.map((m) => m.id);
  dispatch({
    type: "addExpense",
    groupId: "g",
    expense: { description: "Dinner", amountCents: 3000, paidBy: ids[0]!, splitAmong: ids },
  });
};

async function renderForm(onCancel = jest.fn(), onDeleted = jest.fn()) {
  return renderWithTsepi(
    <WithGroup>
      {(group) => (
        <DeleteExpenseForm
          group={group}
          expenseId={group.expenses[0]?.id ?? "gone"}
          onCancel={onCancel}
          onDeleted={onDeleted}
        />
      )}
    </WithGroup>,
    { seed: dinnerPaidByAna },
  );
}

describe("DeleteExpenseForm", () => {
  it("shows what is about to be deleted", async () => {
    await renderForm();
    expect(screen.getByText("Dinner")).toBeOnTheScreen();
    expect(screen.getByText("You paid · split 3")).toBeOnTheScreen();
    expect(screen.getByText("Balances will be recalculated.")).toBeOnTheScreen();
  });

  it("deletes the expense", async () => {
    const onDeleted = jest.fn();
    const { user, saved } = await renderForm(jest.fn(), onDeleted);
    await user.press(screen.getByRole("button", { name: "Delete" }));
    expect(groupOf(saved()).expenses).toEqual([]);
    expect(onDeleted).toHaveBeenCalledTimes(1);
  });

  it("keeps the expense", async () => {
    const onCancel = jest.fn();
    const { user, saved } = await renderForm(onCancel);
    await user.press(screen.getByRole("button", { name: "Cancel" }));
    expect(groupOf(saved()).expenses).toHaveLength(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
