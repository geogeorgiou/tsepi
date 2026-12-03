import { screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { GroupPage } from "./GroupPage";
import { memberId, renderWithTsepi, type SeedDispatch } from "#test/renderWithTsepi";

afterEach(() => {
  vi.unstubAllGlobals();
  location.hash = "";
});

const lisbon = (me?: string) => (dispatch: SeedDispatch) => {
  dispatch({
    type: "createGroup",
    id: "g",
    name: "Lisbon trip",
    memberNames: ["Ana", "Ben", "Cleo"],
    me,
  });
};

async function renderGroup(me?: string) {
  const r = renderWithTsepi(<GroupPage groupId="g" />, { seed: lisbon(me) });
  await screen.findByRole("heading", { level: 1 });
  return r;
}

const people = () => screen.getByRole("region", { name: /People/ });
const addForm = () => screen.getByRole("form", { name: "Add expense" });
const expenses = () => screen.getByRole("region", { name: "Expenses" });
const splitChips = () =>
  within(addForm())
    .getAllByRole("button")
    .filter((b) => b.hasAttribute("aria-pressed"));

async function openOptions(user: ReturnType<typeof renderWithTsepi>["user"]) {
  await user.click(screen.getByLabelText("Group options"));
}

describe("GroupPage header avatars", () => {
  it("shows everyone in a small group, with no badge", async () => {
    await renderGroup("Ana");
    expect(screen.getByRole("img", { name: "3 people" })).toHaveTextContent(/^ABC$/);
  });

  it("shows at most four avatars and badges the rest", async () => {
    renderWithTsepi(<GroupPage groupId="g" />, {
      seed: (dispatch) =>
        dispatch({
          type: "createGroup",
          id: "g",
          name: "Big trip",
          memberNames: ["Ana", "Ben", "Cleo", "Dan", "Eve", "Finn"],
        }),
    });
    await screen.findByRole("heading", { level: 1 });
    expect(screen.getByRole("img", { name: "6 people" })).toHaveTextContent(/^ABCD\+2$/);
  });
});

describe("GroupPage members", () => {
  it("adds a member, who can then be removed", async () => {
    const { user, saved } = await renderGroup("Ana");
    await user.type(within(people()).getByLabelText("Name"), "Dan");
    await user.click(within(people()).getByRole("button", { name: "Add" }));
    expect(within(people()).getByText("Dan")).toBeInTheDocument();
    expect(within(people()).getByLabelText("Name")).toHaveValue("");
    expect(saved().groups[0]!.members.map((m) => m.name)).toEqual(["Ana", "Ben", "Cleo", "Dan"]);

    await user.click(within(people()).getByRole("button", { name: "Remove Dan" }));
    expect(within(people()).queryByText("Dan")).not.toBeInTheDocument();
    expect(saved().groups[0]!.members.map((m) => m.name)).toEqual(["Ana", "Ben", "Cleo"]);
  });

  it("won't remove a member an expense refers to", async () => {
    const { user } = await renderGroup("Ana");
    await user.type(within(addForm()).getByLabelText("Amount (EUR)"), "30");
    await user.click(within(addForm()).getByRole("button", { name: "Add expense" }));
    expect(within(people()).queryByRole("button", { name: "Remove Ben" })).not.toBeInTheDocument();
  });

  it("asks who I am until I pick, then speaks to me", async () => {
    const { user, saved } = await renderGroup();
    const ask = screen
      .getByRole("heading", { name: "Who are you in this group?" })
      .closest("section")!;
    await user.click(within(ask as HTMLElement).getByRole("button", { name: "Ben" }));

    expect(screen.queryByText("Who are you in this group?")).not.toBeInTheDocument();
    const g = saved().groups[0]!;
    expect(g.members.find((m) => m.id === g.meId)?.name).toBe("Ben");
    expect(screen.getByText("You're all settled")).toBeInTheDocument();
    expect(within(addForm()).getByRole("button", { name: "✓ You" })).toBeInTheDocument();
  });

  it("moves me to another member with That's me", async () => {
    const { user, saved } = await renderGroup("Ana");
    const cleoRow = within(people()).getByText("Cleo").closest("li")!;
    await user.click(within(cleoRow).getByRole("button", { name: "That's me" }));
    expect(within(cleoRow).getByText("You")).toBeInTheDocument();
    const g = saved().groups[0]!;
    expect(g.members.find((m) => m.id === g.meId)?.name).toBe("Cleo");
  });
});

describe("GroupPage add expense", () => {
  it("splits equally between everyone by default", async () => {
    const { user } = await renderGroup("Ana");
    const form = addForm();
    await user.type(within(form).getByLabelText("What for?"), "Dinner");
    await user.type(within(form).getByLabelText("Amount (EUR)"), "90");
    expect(form).toHaveTextContent("≈ 30.00 € each");
    await user.selectOptions(within(form).getByLabelText("Paid by"), "Ben");
    await user.click(within(form).getByRole("button", { name: "Add expense" }));

    const row = within(expenses()).getByText("Dinner").closest("li")!;
    expect(row).toHaveTextContent("Ben paid · split 3");
    expect(row).toHaveTextContent("90.00 €");
    const balances = screen.getByRole("list", { name: "Balances" });
    expect(balances).toHaveTextContent("Benpaid 90.00 €gets back+60.00 €");
    expect(balances).toHaveTextContent("Youpaid 0.00 €owe−30.00 €");
    expect(within(form).getByLabelText("What for?")).toHaveValue("");
    expect(within(form).getByLabelText("Amount (EUR)")).toHaveValue("");
  });

  it("splits only between the toggled members", async () => {
    const { user } = await renderGroup("Ana");
    const form = addForm();
    await user.type(within(form).getByLabelText("Amount (EUR)"), "40");
    await user.click(within(form).getByRole("button", { name: "✓ Cleo" }));
    expect(within(form).getByRole("button", { name: "Cleo" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(form).toHaveTextContent("≈ 20.00 € each");
    await user.click(within(form).getByRole("button", { name: "Add expense" }));
    expect(within(expenses()).getByText("You paid · split 2 · Food")).toBeInTheDocument();
    expect(splitChips().map((c) => c.textContent)).toEqual(["✓ You", "✓ Ben", "✓ Cleo"]);
  });

  it("won't add an expense split with only one person", async () => {
    const { user, saved } = await renderGroup("Ana");
    const form = addForm();
    const submit = within(form).getByRole("button", { name: "Add expense" });
    await user.type(within(form).getByLabelText("Amount (EUR)"), "10");
    await user.click(within(form).getByRole("button", { name: "✓ Ben" }));
    await user.click(within(form).getByRole("button", { name: "✓ Cleo" }));
    expect(splitChips().map((c) => c.textContent)).toEqual(["✓ You", "Ben", "Cleo"]);
    expect(form).toHaveTextContent("Pick at least 2 people to split with");
    expect(submit).toBeDisabled();
    await user.click(submit);
    expect(saved().groups[0]!.expenses).toHaveLength(0);

    await user.click(within(form).getByRole("button", { name: "Ben" }));
    expect(form).not.toHaveTextContent("Pick at least 2 people to split with");
    expect(submit).toBeEnabled();
  });

  it("won't add with nobody to split with or an invalid amount", async () => {
    const { user } = await renderGroup("Ana");
    const form = addForm();
    const submit = within(form).getByRole("button", { name: "Add expense" });
    await user.type(within(form).getByLabelText("Amount (EUR)"), "abc");
    expect(form).toHaveTextContent("Enter a valid amount");
    expect(submit).toBeDisabled();
    await user.clear(within(form).getByLabelText("Amount (EUR)"));
    await user.type(within(form).getByLabelText("Amount (EUR)"), "10");
    for (const name of ["✓ You", "✓ Ben", "✓ Cleo"]) {
      await user.click(within(form).getByRole("button", { name }));
    }
    expect(form).toHaveTextContent("Pick at least 2 people to split with");
    expect(submit).toBeDisabled();
  });

  it("files an expense under a custom category typed into Other", async () => {
    const { user, saved } = await renderGroup("Ana");
    const form = addForm();
    await user.selectOptions(within(form).getByLabelText("Category"), "Other");
    await user.type(within(form).getByLabelText("Custom category"), "Transport");
    await user.type(within(form).getByLabelText("What for?"), "Taxi");
    await user.type(within(form).getByLabelText("Amount (EUR)"), "12");
    await user.click(within(form).getByRole("button", { name: "Add expense" }));

    expect(within(expenses()).getByText("Taxi").closest("li")).toHaveTextContent(
      "You paid · split 3 · Transport",
    );
    expect(saved().groups[0]!.categories).toContain("Transport");
    expect(within(form).getByLabelText("Category")).toHaveTextContent("Transport");
  });

  it("keeps the split valid when members change, and new members join it", async () => {
    const { user } = await renderGroup("Ana");
    const form = addForm();
    await user.selectOptions(within(form).getByLabelText("Paid by"), "Cleo");

    await user.type(within(people()).getByLabelText("Name"), "Dan");
    await user.click(within(people()).getByRole("button", { name: "Add" }));
    expect(splitChips().map((c) => c.textContent)).toEqual(["✓ You", "✓ Ben", "✓ Cleo", "✓ Dan"]);

    await user.click(within(people()).getByRole("button", { name: "Remove Cleo" }));
    expect(splitChips().map((c) => c.textContent)).toEqual(["✓ You", "✓ Ben", "✓ Dan"]);
    expect(within(form).getByLabelText("Paid by")).toHaveDisplayValue("Ana (you)");

    await user.type(within(form).getByLabelText("Amount (EUR)"), "30");
    await user.click(within(form).getByRole("button", { name: "Add expense" }));
    expect(within(expenses()).getByText("You paid · split 3 · Food")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Balances" })).toHaveTextContent("Dan");
  });

  it("keeps someone unticked from the split when members are added or removed", async () => {
    const { user } = await renderGroup("Ana");
    await user.click(splitChips().find((c) => c.textContent === "✓ Ben")!);
    expect(splitChips().map((c) => c.textContent)).toEqual(["✓ You", "Ben", "✓ Cleo"]);

    await user.type(within(people()).getByLabelText("Name"), "Dan");
    await user.click(within(people()).getByRole("button", { name: "Add" }));
    expect(splitChips().map((c) => c.textContent)).toEqual(["✓ You", "Ben", "✓ Cleo", "✓ Dan"]);

    await user.click(within(people()).getByRole("button", { name: "Remove Cleo" }));
    expect(splitChips().map((c) => c.textContent)).toEqual(["✓ You", "Ben", "✓ Dan"]);
  });
});

describe("GroupPage where it went", () => {
  it("ranks categories biggest first with share and amount", async () => {
    renderWithTsepi(<GroupPage groupId="g" />, {
      seed: (dispatch) => {
        lisbon("Ana")(dispatch);
        const state = dispatch({ type: "setTrackCategories", groupId: "g", enabled: true });
        const ana = memberId(state, "g", "Ana");
        const ben = memberId(state, "g", "Ben");
        for (const [category, amountCents] of [
          ["Gas", 3000],
          ["Food", 6000],
          ["Supermarket", 1000],
        ] as const) {
          dispatch({
            type: "addExpense",
            groupId: "g",
            expense: {
              description: category,
              amountCents,
              paidBy: ana,
              splitAmong: [ana, ben],
              category,
            },
          });
        }
      },
    });
    const list = await screen.findByRole("list", { name: "Spending by category" });
    const rows = within(list).getAllByRole("listitem");
    expect(rows).toHaveLength(3);
    for (const [i, [name, share, amount]] of [
      ["Food", "· 60%", "60.00 €"],
      ["Gas", "· 30%", "30.00 €"],
      ["Supermarket", "· 10%", "10.00 €"],
    ].entries()) {
      const row = within(rows[i]!);
      expect(row.getByText(name!)).toBeInTheDocument();
      expect(row.getByText(share!)).toBeInTheDocument();
      expect(row.getByText(amount!)).toBeInTheDocument();
    }
  });
});

describe("GroupPage options", () => {
  it("keeps the group when the delete dialog is dismissed", async () => {
    const { user, saved } = await renderGroup("Ana");
    await openOptions(user);
    await user.click(screen.getByRole("button", { name: "Delete group" }));

    const dialog = screen.getByRole("dialog", { name: "Delete group?" });
    expect(dialog).toHaveTextContent("Lisbon trip");
    expect(within(dialog).getByRole("button", { name: "Keep group" })).toHaveFocus();
    await user.click(within(dialog).getByRole("button", { name: "Keep group" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(saved().groups).toHaveLength(1);
    expect(location.hash).toBe("");
  });

  it("deletes the settled group once acknowledged and goes home", async () => {
    const { user, saved } = await renderGroup("Ana");
    await openOptions(user);
    await user.click(screen.getByRole("button", { name: "Delete group" }));

    const dialog = screen.getByRole("dialog");
    const confirm = within(dialog).getByRole("button", { name: "Delete forever" });
    expect(confirm).toBeDisabled();
    expect(within(dialog).queryByRole("alert")).toBeNull();

    await user.click(within(dialog).getByRole("checkbox", { name: /Everyone has settled up/ }));
    await user.click(confirm);

    expect(saved().groups).toHaveLength(0);
    expect(location.hash).toBe("#/");
  });

  it("tracks categories by default, and can turn tracking off and on", async () => {
    const { user, saved } = await renderGroup("Ana");
    expect(saved().groups[0]!.trackCategories).toBe(true);
    const form = addForm();
    expect(within(form).getByLabelText("Category")).toHaveDisplayValue("Food");
    await user.type(within(form).getByLabelText("Amount (EUR)"), "30");
    await user.click(within(form).getByRole("button", { name: "Add expense" }));
    expect(screen.getByRole("heading", { name: "Where it went" })).toBeInTheDocument();
    expect(within(expenses()).getByText("🍽️")).toBeInTheDocument();

    await openOptions(user);
    const track = screen.getByRole("checkbox", { name: "Track categories" });
    expect(track).toBeChecked();
    await user.click(track);
    expect(saved().groups[0]!.trackCategories).toBe(false);
    expect(within(addForm()).queryByLabelText("Category")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Where it went" })).not.toBeInTheDocument();

    await user.click(track);
    expect(track).toBeChecked();
    expect(saved().groups[0]!.trackCategories).toBe(true);
    expect(within(addForm()).getByLabelText("Category")).toBeInTheDocument();
  });
});
