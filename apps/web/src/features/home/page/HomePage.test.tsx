import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { HomePage } from "./HomePage";
import { memberId, renderWithFairshare, type SeedDispatch } from "#test/renderWithFairshare";

function seedUp60InLisbonDown20InFlatAndOldWithoutMe(dispatch: SeedDispatch) {
  let s = dispatch({
    type: "createGroup",
    id: "lisbon",
    name: "Lisbon trip",
    memberNames: ["Me", "Ana", "Ben"],
    me: "Me",
  });
  dispatch({
    type: "addExpense",
    groupId: "lisbon",
    expense: {
      description: "Dinner",
      amountCents: 9000,
      paidBy: memberId(s, "lisbon", "Me"),
      splitAmong: ["Me", "Ana", "Ben"].map((n) => memberId(s, "lisbon", n)),
    },
  });
  s = dispatch({
    type: "createGroup",
    id: "flat",
    name: "Flat",
    memberNames: ["Me", "Dana"],
    me: "Me",
  });
  dispatch({
    type: "addExpense",
    groupId: "flat",
    expense: {
      description: "Internet",
      amountCents: 4000,
      paidBy: memberId(s, "flat", "Dana"),
      splitAmong: [memberId(s, "flat", "Me"), memberId(s, "flat", "Dana")],
    },
  });
  dispatch({ type: "createGroup", id: "old", name: "Old", memberNames: ["Ana", "Ben"] });
}

describe("HomePage", () => {
  it("shows the net across groups where I'm set, with its status label", async () => {
    renderWithFairshare(<HomePage />, { seed: seedUp60InLisbonDown20InFlatAndOldWithoutMe });
    const hero = await screen.findByRole("region", { name: "Net across 2 groups" });
    expect(within(hero).getByLabelText("+40.00 €")).toBeInTheDocument();
    expect(within(hero).getByText("You're owed overall")).toBeInTheDocument();
    expect(
      within(hero).getByText("Pick who you are in 1 group to include it."),
    ).toBeInTheDocument();
  });

  it("says I owe overall when the net is negative", async () => {
    renderWithFairshare(<HomePage />, {
      seed: (dispatch) => {
        const s = dispatch({
          type: "createGroup",
          id: "flat",
          name: "Flat",
          memberNames: ["Me", "Dana"],
          me: "Me",
        });
        dispatch({
          type: "addExpense",
          groupId: "flat",
          expense: {
            description: "Internet",
            amountCents: 4000,
            paidBy: memberId(s, "flat", "Dana"),
            splitAmong: [memberId(s, "flat", "Me"), memberId(s, "flat", "Dana")],
          },
        });
      },
    });
    expect(await screen.findByText("You owe overall")).toBeInTheDocument();
  });

  it("lists each group as a card linking to it, with my balance or a prompt to pick me", async () => {
    renderWithFairshare(<HomePage />, { seed: seedUp60InLisbonDown20InFlatAndOldWithoutMe });
    const groups = await screen.findByRole("region", { name: "Groups" });
    const lisbon = within(groups).getByRole("link", { name: /Lisbon trip/ });
    expect(lisbon).toHaveAttribute("href", "#/group/lisbon");
    expect(lisbon).toHaveTextContent("+60.00 €");
    expect(lisbon).toHaveTextContent("get back");
    expect(lisbon).toHaveTextContent("3 people · 90.00 € spent");
    expect(within(groups).getByRole("link", { name: /Flat/ })).toHaveTextContent("owe");
    expect(within(groups).getByRole("link", { name: /Old/ })).toHaveTextContent("Pick who you are");
  });

  it("shows recent activity across groups, linking to each group", async () => {
    renderWithFairshare(<HomePage />, { seed: seedUp60InLisbonDown20InFlatAndOldWithoutMe });
    const activity = await screen.findByRole("region", { name: "Recent activity" });
    const dinner = within(activity).getByRole("link", { name: /Dinner/ });
    expect(dinner).toHaveAttribute("href", "#/group/lisbon");
    expect(dinner).toHaveTextContent("You paid · Lisbon trip");
    expect(within(activity).getByRole("link", { name: /Internet/ })).toHaveTextContent(
      "Dana paid · Flat",
    );
  });

  it("lists transfers involving me, and marking one as paid settles it", async () => {
    const { user } = renderWithFairshare(<HomePage />, {
      seed: seedUp60InLisbonDown20InFlatAndOldWithoutMe,
    });
    const settle = await screen.findByRole("region", { name: /To settle/ });
    expect(within(settle).getByText("3 transfers")).toBeInTheDocument();
    expect(within(settle).getByText("Ana pays you")).toBeInTheDocument();
    expect(within(settle).getByText("Ben pays you")).toBeInTheDocument();
    expect(within(settle).getByText("You pay Dana")).toBeInTheDocument();

    await user.click(
      within(settle).getByRole("button", { name: "Mark as paid: you pay Dana, Flat" }),
    );
    expect(within(settle).queryByText("You pay Dana")).not.toBeInTheDocument();
    expect(within(settle).getByText("2 transfers")).toBeInTheDocument();
    const activity = screen.getByRole("region", { name: "Recent activity" });
    expect(within(activity).getByRole("link", { name: /You paid Dana/ })).toHaveTextContent(
      "Settlement · Flat",
    );
  });
});
