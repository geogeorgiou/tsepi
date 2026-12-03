import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { seedLisbon } from "@tsepi/core/fixtures";
import { DeleteGroupForm } from "./DeleteGroupForm";

async function renderForm(onClose = vi.fn(), onDeleted = vi.fn()) {
  const r = renderWithTsepi(
    <DeleteGroupForm groupId="g" open onClose={onClose} onDeleted={onDeleted} />,
    { seed: seedLisbon() },
  );
  await screen.findByRole("dialog", { name: "Delete group?" });
  return r;
}

describe("DeleteGroupForm", () => {
  it("deletes the group only after the acknowledgement", async () => {
    const onDeleted = vi.fn();
    const { user, saved } = await renderForm(vi.fn(), onDeleted);
    const confirm = screen.getByRole("button", { name: "Delete forever" });
    expect(confirm).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: /Everyone has settled up/ }));
    await user.click(confirm);
    expect(saved().groups).toEqual([]);
    expect(onDeleted).toHaveBeenCalledOnce();
  });

  it("keeps the group", async () => {
    const onClose = vi.fn();
    const { user, saved } = await renderForm(onClose);
    await user.click(screen.getByRole("button", { name: "Keep group" }));
    expect(saved().groups).toHaveLength(1);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
