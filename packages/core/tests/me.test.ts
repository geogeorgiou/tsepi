import { describe, expect, it } from "vite-plus/test";
import { deserialize, initialState, reducer } from "../src/index";

const create = (me?: number | string) =>
  reducer(initialState, {
    type: "createGroup",
    id: "g",
    name: "Lisbon",
    memberNames: ["Ana", " Ben ", "Cleo"],
    me,
  });
const memberId = (s: ReturnType<typeof create>, name: string) =>
  s.groups[0]!.members.find((m) => m.name === name)!.id;

describe("who is me in a group", () => {
  it("is unset unless chosen on create", () => {
    expect(create().groups[0]!.meId).toBeUndefined();
  });

  it("can be chosen on create by position in the names list", () => {
    const s = create(1);
    expect(s.groups[0]!.meId).toBe(memberId(s, "Ben"));
  });

  it("can be chosen on create by name, ignoring case and spacing", () => {
    const s = create(" cleo");
    expect(s.groups[0]!.meId).toBe(memberId(s, "Cleo"));
  });

  it("ignores a 'me' that isn't one of the members", () => {
    expect(create("Dana").groups[0]!.meId).toBeUndefined();
    expect(create(7).groups[0]!.meId).toBeUndefined();
  });

  it("is changed by setMe, which only accepts members of the group", () => {
    let s = create(0);
    s = reducer(s, { type: "setMe", groupId: "g", memberId: memberId(s, "Cleo") });
    expect(s.groups[0]!.meId).toBe(memberId(s, "Cleo"));
    s = reducer(s, { type: "setMe", groupId: "g", memberId: "stranger" });
    expect(s.groups[0]!.meId).toBe(memberId(s, "Cleo"));
  });

  it("is cleared when that member is removed", () => {
    let s = create("Ben");
    s = reducer(s, { type: "removeMember", groupId: "g", memberId: memberId(s, "Ben") });
    expect(s.groups[0]!.meId).toBeUndefined();
  });

  it("survives removing someone else", () => {
    let s = create("Ben");
    const ben = memberId(s, "Ben");
    s = reducer(s, { type: "removeMember", groupId: "g", memberId: memberId(s, "Ana") });
    expect(s.groups[0]!.meId).toBe(ben);
  });

  it("is absent on data saved before it existed", () => {
    const old = JSON.stringify({
      version: 1,
      groups: [
        {
          id: "g",
          name: "Old",
          currency: "EUR",
          members: [{ id: "a", name: "Ana" }],
          expenses: [],
          trackCategories: false,
          categories: ["Food"],
          createdAt: 1,
        },
      ],
    });
    const s = reducer(initialState, { type: "hydrate", state: deserialize(old) });
    expect(s.groups[0]!.meId).toBeUndefined();
    expect(s.groups[0]!.members).toHaveLength(1);
  });
});
