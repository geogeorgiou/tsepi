import { describe, expect, it } from "vite-plus/test";
import { buildState, fixtures, persistedFixture, seedLisbon } from "./fixtures";
import { summarizeGroup } from "./split";
import { deserialize } from "./store";

const nameOf = (state: ReturnType<typeof buildState>, id: string | undefined) =>
  state.groups[0]!.members.find((m) => m.id === id)?.name;

describe("fixtures", () => {
  it("empty saves nothing", () => {
    expect(persistedFixture("empty")).toBeNull();
  });

  it("lisbon is a settled Ana, Ben and Cleo group where I am Ana, in English", () => {
    const state = deserialize(JSON.stringify(JSON.parse(persistedFixture("lisbon")!).state));
    expect(state.language).toBe("en");
    const [group] = state.groups;
    expect(group).toMatchObject({ id: "g", name: "Lisbon trip", currency: "EUR", expenses: [] });
    expect(group!.members.map((m) => m.name)).toEqual(["Ana", "Ben", "Cleo"]);
    expect(nameOf(state, group!.meId)).toBe("Ana");
  });

  it("lisbon-owing leaves Ana owing Ben for one dinner", () => {
    const state = buildState(fixtures["lisbon-owing"]);
    const transfers = summarizeGroup(state.groups[0]!).settlements;
    expect(
      transfers.map((t) => [nameOf(state, t.from), nameOf(state, t.to), t.amountCents]),
    ).toEqual([["Ana", "Ben", 1500]]);
  });

  it("lisbon can leave me unset", () => {
    expect(buildState(seedLisbon({ me: null })).groups[0]!.meId).toBeUndefined();
  });
});
