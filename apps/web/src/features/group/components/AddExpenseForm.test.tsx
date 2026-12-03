import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { groupOf, memberId, renderWithTsepi, WithGroup } from "#test/renderWithTsepi";
import { type Seed, seedLisbon } from "@tsepi/core/fixtures";
import { AddExpenseForm } from "./AddExpenseForm";

async function renderForm(seed: Seed = seedLisbon()) {
  const r = renderWithTsepi(<WithGroup>{(group) => <AddExpenseForm group={group} />}</WithGroup>, {
    seed,
  });
  await screen.findByRole("button", { name: "Add expense" });
  return r;
}

const withoutCategories: Seed = (dispatch) => {
  seedLisbon()(dispatch);
  dispatch({ type: "setTrackCategories", groupId: "g", enabled: false });
};

describe("AddExpenseForm", () => {
  it("adds an expense paid by me and split between everyone by default", async () => {
    const { user, saved, state } = await renderForm();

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
    const { user, saved, state } = await renderForm();
    await user.type(screen.getByLabelText("What for?"), "Taxi");
    await user.type(screen.getByLabelText("Amount (EUR)"), "12");
    await user.click(screen.getByRole("button", { name: "✓ Cleo" }));
    await user.click(screen.getByRole("button", { name: "Add expense" }));

    expect(groupOf(saved()).expenses[0]!.splitAmong).toEqual(
      ["Ana", "Ben"].map((n) => memberId(state, "g", n)),
    );
  });

  it("asks for a category when the group tracks categories", async () => {
    await renderForm();
    expect(screen.getByLabelText("Category")).toBeInTheDocument();
  });

  it("does not ask for a category when the group does not track them", async () => {
    await renderForm(withoutCategories);
    expect(screen.queryByLabelText("Category")).not.toBeInTheDocument();
  });

  it("won't add an expense split with only one person", async () => {
    const { user, saved } = await renderForm();
    const submit = screen.getByRole("button", { name: "Add expense" });
    await user.type(screen.getByLabelText("Amount (EUR)"), "10");
    await user.click(screen.getByRole("button", { name: "✓ Ben" }));
    await user.click(screen.getByRole("button", { name: "✓ Cleo" }));
    expect(screen.getByText("Pick at least 2 people to split with")).toBeInTheDocument();
    expect(submit).toBeDisabled();
    await user.click(submit);
    expect(groupOf(saved()).expenses).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: "Ben" }));
    expect(screen.queryByText("Pick at least 2 people to split with")).not.toBeInTheDocument();
    expect(submit).toBeEnabled();
  });

  it("won't add with nobody to split with", async () => {
    const { user } = await renderForm();
    await user.type(screen.getByLabelText("Amount (EUR)"), "10");
    for (const name of ["✓ You", "✓ Ben", "✓ Cleo"]) {
      await user.click(screen.getByRole("button", { name }));
    }
    expect(screen.getByText("Pick at least 2 people to split with")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add expense" })).toBeDisabled();
  });

  it("won't add with an invalid amount", async () => {
    const { user } = await renderForm();
    await user.type(screen.getByLabelText("Amount (EUR)"), "abc");
    expect(screen.getByText("Enter a valid amount")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add expense" })).toBeDisabled();
  });

  it("files an expense under a custom category typed into Other", async () => {
    const { user, saved } = await renderForm();
    await user.selectOptions(screen.getByLabelText("Category"), "Other");
    await user.type(screen.getByLabelText("Custom category"), "Transport");
    await user.type(screen.getByLabelText("What for?"), "Taxi");
    await user.type(screen.getByLabelText("Amount (EUR)"), "12");
    await user.click(screen.getByRole("button", { name: "Add expense" }));

    const group = groupOf(saved());
    expect(group.expenses[0]).toMatchObject({ description: "Taxi", category: "Transport" });
    expect(group.categories).toContain("Transport");
    expect(screen.getByLabelText("Category")).toHaveTextContent("Transport");
  });
});
