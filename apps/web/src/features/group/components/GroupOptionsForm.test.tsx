import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { groupOf, renderWithTsepi, WithGroup } from "#test/renderWithTsepi";
import { seedLisbon } from "@tsepi/core/fixtures";
import { GroupOptionsForm } from "./GroupOptionsForm";

afterEach(() => {
  location.hash = "";
});

async function renderForm() {
  const r = renderWithTsepi(
    <WithGroup>{(group) => <GroupOptionsForm group={group} />}</WithGroup>,
    {
      seed: seedLisbon(),
    },
  );
  await r.user.click(await screen.findByLabelText("Group options"));
  return r;
}

describe("GroupOptionsForm", () => {
  it("turns category tracking off and on", async () => {
    const { user, saved } = await renderForm();
    const track = screen.getByRole("checkbox", { name: "Track categories" });
    expect(track).toBeChecked();
    await user.click(track);
    expect(groupOf(saved()).trackCategories).toBe(false);
    await user.click(track);
    expect(groupOf(saved()).trackCategories).toBe(true);
  });

  it("deletes the group through the confirmation and goes home", async () => {
    const { user, saved } = await renderForm();
    await user.click(screen.getByRole("button", { name: "Delete group" }));
    await user.click(screen.getByRole("checkbox", { name: /Everyone has settled up/ }));
    await user.click(screen.getByRole("button", { name: "Delete forever" }));
    expect(saved().groups).toEqual([]);
    expect(location.hash).toBe("#/");
  });
});
