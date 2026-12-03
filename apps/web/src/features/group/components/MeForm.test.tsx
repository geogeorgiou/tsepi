import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { groupOf, memberId, renderWithTsepi, seedLisbon, WithGroup } from "#test/renderWithTsepi";
import { MeForm } from "./MeForm";

describe("MeForm", () => {
  it("sets me to the picked person", async () => {
    const { user, saved, state } = renderWithTsepi(
      <WithGroup>{(group) => <MeForm group={group} />}</WithGroup>,
      { seed: seedLisbon() },
    );
    await screen.findByRole("heading", { name: "Who are you in this group?" });
    await user.click(screen.getByRole("button", { name: "Cleo" }));
    expect(groupOf(saved()).meId).toBe(memberId(state, "g", "Cleo"));
  });
});
