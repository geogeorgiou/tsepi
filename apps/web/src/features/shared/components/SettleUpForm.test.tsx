import type { Group } from "@tsepi/core";
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import {
  groupOf,
  memberId,
  renderWithTsepi,
  type SeedDispatch,
  WithGroup,
} from "#test/renderWithTsepi";
import { SettleUpForm } from "./SettleUpForm";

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

const benOwesAna = (group: Group, caption?: string) => {
  const id = (n: string) => group.members.find((m) => m.name === n)!.id;
  return [{ groupId: "g", from: id("Ben"), to: id("Ana"), amountCents: 1000, caption }];
};

describe("SettleUpForm", () => {
  it("records the payment as a settlement", async () => {
    const { user, saved, state } = renderWithTsepi(
      <WithGroup>{(group) => <SettleUpForm transfers={benOwesAna(group)} />}</WithGroup>,
      { seed: dinnerPaidByAna },
    );
    await user.click(await screen.findByRole("button", { name: "Mark as paid: Ben pays you" }));
    expect(groupOf(saved()).expenses.find((e) => e.kind === "settlement")).toMatchObject({
      paidBy: memberId(state, "g", "Ben"),
      splitAmong: [memberId(state, "g", "Ana")],
      amountCents: 1000,
    });
  });

  it("names the group when the transfer carries one", async () => {
    renderWithTsepi(
      <WithGroup>
        {(group) => <SettleUpForm transfers={benOwesAna(group, "Lisbon trip")} />}
      </WithGroup>,
      { seed: dinnerPaidByAna },
    );
    expect(
      await screen.findByRole("button", { name: "Mark as paid: Ben pays you, Lisbon trip" }),
    ).toBeInTheDocument();
  });
});
