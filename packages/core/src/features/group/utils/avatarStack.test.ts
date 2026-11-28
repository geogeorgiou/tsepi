import { describe, expect, it } from "vite-plus/test";
import { MAX_AVATARS, avatarStack } from "./avatarStack";

describe("avatarStack", () => {
  it("shows everyone when the group fits", () => {
    expect(avatarStack(["A", "B", "C", "D"])).toEqual({
      shown: ["A", "B", "C", "D"],
      hiddenCount: 0,
    });
  });

  it("shows the first four and counts the rest", () => {
    expect(MAX_AVATARS).toBe(4);
    expect(avatarStack(["A", "B", "C", "D", "E", "F", "G"])).toEqual({
      shown: ["A", "B", "C", "D"],
      hiddenCount: 3,
    });
  });

  it("handles an empty group", () => {
    expect(avatarStack([])).toEqual({ shown: [], hiddenCount: 0 });
  });
});
