import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { NewGroupForm } from "./NewGroupForm";
import { renderWithFairshare } from "./test/renderWithFairshare";

describe("NewGroupForm", () => {
  it("creates the group with its people, me and currency, and hands back its id", async () => {
    const onCreated = vi.fn();
    const { user, saved } = renderWithFairshare(<NewGroupForm onCreated={onCreated} />);

    const create = screen.getByRole("button", { name: "Create group" });
    expect(create).toBeDisabled();
    await user.type(screen.getByLabelText("Group name"), "Lisbon trip");
    await user.type(screen.getByLabelText("People (comma separated)"), "Ana, Ben, Cleo");
    await user.click(screen.getByRole("button", { name: "Ben" }));
    expect(screen.getByRole("button", { name: "✓ Ben" })).toHaveAttribute("aria-pressed", "true");
    await user.selectOptions(screen.getByLabelText("Currency"), "GBP");
    await user.click(create);

    const [group] = saved().groups;
    expect(group).toMatchObject({ name: "Lisbon trip", currency: "GBP" });
    expect(group!.members.map((m) => m.name)).toEqual(["Ana", "Ben", "Cleo"]);
    expect(group!.members.find((m) => m.id === group!.meId)?.name).toBe("Ben");
    expect(onCreated).toHaveBeenCalledExactlyOnceWith(group!.id);
  });

  it("offers Cancel only when given a way back", async () => {
    const onCancel = vi.fn();
    const { user, rerender } = renderWithFairshare(<NewGroupForm onCreated={() => {}} />);
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
    rerender(<NewGroupForm onCreated={() => {}} onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
