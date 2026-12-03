import { screen } from "@testing-library/react-native";
import type { Group } from "@tsepi/core";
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

const debtsToAna = (group: Group) => {
  const id = (n: string) => group.members.find((m) => m.name === n)!.id;
  return ["Ben", "Cleo"].map((n) => ({
    groupId: "g",
    from: id(n),
    to: id("Ana"),
    amountCents: 1000,
  }));
};

async function renderForm(onSquare = jest.fn()) {
  const r = await renderWithTsepi(
    <WithGroup>
      {(group) => <SettleUpForm transfers={debtsToAna(group)} onSquare={onSquare} />}
    </WithGroup>,
    { seed: dinnerPaidByAna },
  );
  return { ...r, id: (n: string) => memberId(r.state, "g", n) };
}

describe("SettleUpForm", () => {
  it("records the payment as a settlement", async () => {
    const { user, saved, id } = await renderForm();
    await user.press(screen.getByRole("button", { name: "Mark as paid: Ben pays you" }));
    expect(groupOf(saved()).expenses.find((e) => e.kind === "settlement")).toMatchObject({
      kind: "settlement",
      paidBy: id("Ben"),
      splitAmong: [id("Ana")],
      amountCents: 1000,
    });
  });

  it("reports square only once the last debt is paid", async () => {
    const onSquare = jest.fn();
    const { user } = await renderForm(onSquare);
    await user.press(screen.getByRole("button", { name: "Mark as paid: Ben pays you" }));
    expect(onSquare).not.toHaveBeenCalled();
    await user.press(screen.getByRole("button", { name: "Mark as paid: Cleo pays you" }));
    expect(onSquare).toHaveBeenCalledTimes(1);
  });
});
