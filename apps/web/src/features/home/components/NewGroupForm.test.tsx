import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { NewGroupForm } from "./NewGroupForm";

describe("NewGroupForm", () => {
  it("creates the group with its people, me and currency", async () => {
    const onCreated = vi.fn();
    const { user, saved } = renderWithTsepi(<NewGroupForm onCreated={onCreated} />);

    const create = screen.getByRole("button", { name: "Create group" });
    expect(create).toBeDisabled();
    await user.type(screen.getByLabelText("Group name"), "Lisbon trip");
    await user.type(screen.getByLabelText("People (comma separated)"), "Ana, Ben, Cleo");
    await user.click(screen.getByRole("button", { name: "Ben" }));
    await user.selectOptions(screen.getByLabelText("Currency"), "GBP");
    await user.click(create);

    const [group] = saved().groups;
    expect(group).toMatchObject({ name: "Lisbon trip", currency: "GBP" });
    expect(group!.members.find((m) => m.id === group!.meId)?.name).toBe("Ben");
    expect(onCreated).toHaveBeenCalledWith(group!.id);
  });

  it("offers Cancel only when given a way back", async () => {
    const onCancel = vi.fn();
    const { user, rerender } = renderWithTsepi(<NewGroupForm onCreated={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
    rerender(<NewGroupForm onCreated={vi.fn()} onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
