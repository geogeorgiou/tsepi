import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { groupOf, memberId, renderWithTsepi, seedLisbon, WithGroup } from "#test/renderWithTsepi";
import { AddExpenseForm } from "./AddExpenseForm";

async function renderForm(seed: Parameters<typeof seedLisbon>[0]) {
  const r = renderWithTsepi(<WithGroup>{(group) => <AddExpenseForm group={group} />}</WithGroup>, {
    seed: seedLisbon(seed),
  });
  await screen.findByRole("button", { name: "Add expense" });
  return r;
}

describe("AddExpenseForm", () => {
  it("adds an expense paid by me and split between everyone by default", async () => {
    const { user, saved, state } = await renderForm({ me: "Ana" });

    const submit = screen.getByRole("button", { name: "Add expense" });
    expect(submit).toBeDisabled();
    await user.type(screen.getByLabelText("What for?"), "Dinner");
    await user.type(screen.getByLabelText("Amount (EUR)"), "30");
    await user.click(submit);

    const ids = ["Ana", "Ben", "Cleo"].map((n) => memberId(state, "g", n));
    expect(groupOf(saved()).expenses).toEqual([
      expect.objectContaining({
        description: "Dinner",
        amountCents: 3000,
        paidBy: ids[0],
        splitAmong: ids,
      }),
    ]);
  });

  it("splits only between the people left selected", async () => {
    const { user, saved, state } = await renderForm({ me: "Ana" });
    await user.type(screen.getByLabelText("What for?"), "Taxi");
    await user.type(screen.getByLabelText("Amount (EUR)"), "12");
    await user.click(screen.getByRole("button", { name: "✓ Cleo" }));
    await user.click(screen.getByRole("button", { name: "Add expense" }));

    expect(groupOf(saved()).expenses[0]!.splitAmong).toEqual(
      ["Ana", "Ben"].map((n) => memberId(state, "g", n)),
    );
  });

  it("asks for a category when the group tracks categories", async () => {
    await renderForm({ trackCategories: true });
    expect(screen.getByLabelText("Category")).toBeInTheDocument();
  });

  it("does not ask for a category when the group does not track them", async () => {
    await renderForm({ trackCategories: false });
    expect(screen.queryByLabelText("Category")).not.toBeInTheDocument();
  });
});
