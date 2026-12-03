import { screen } from "@testing-library/react-native";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { seedLisbon } from "@tsepi/core/fixtures";
import { DeleteGroupForm } from "./DeleteGroupForm";

const renderForm = (onCancel = jest.fn(), onDeleted = jest.fn()) =>
  renderWithTsepi(<DeleteGroupForm groupId="g" onCancel={onCancel} onDeleted={onDeleted} />, {
    seed: seedLisbon(),
  });

describe("DeleteGroupForm", () => {
  it("deletes the group only after the acknowledgement", async () => {
    const onDeleted = jest.fn();
    const { user, saved } = await renderForm(jest.fn(), onDeleted);
    const confirm = screen.getByRole("button", { name: "Delete forever" });
    expect(confirm).toBeDisabled();
    await user.press(screen.getByRole("checkbox"));
    await user.press(confirm);
    expect(saved().groups).toEqual([]);
    expect(onDeleted).toHaveBeenCalledTimes(1);
  });

  it("keeps the group", async () => {
    const onCancel = jest.fn();
    const { user, saved } = await renderForm(onCancel);
    await user.press(screen.getByRole("button", { name: "Keep group" }));
    expect(saved().groups).toHaveLength(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
