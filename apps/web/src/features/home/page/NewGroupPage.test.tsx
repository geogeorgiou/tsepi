import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { renderWithFairshare } from "../../../test/renderWithFairshare";
import { NewGroupPage } from "./NewGroupPage";

afterEach(() => {
  location.hash = "";
});

describe("NewGroupPage", () => {
  it("creates the group with its people, me and currency, then navigates to it", async () => {
    const { user, saved } = renderWithFairshare(<NewGroupPage />);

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
    expect(location.hash).toBe(`#/group/${encodeURIComponent(group!.id)}`);
  });

  it("offers Cancel only when given a way back", async () => {
    const onCancel = vi.fn();
    const { user, rerender } = renderWithFairshare(<NewGroupPage />);
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
    rerender(<NewGroupPage onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
