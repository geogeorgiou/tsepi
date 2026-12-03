import { fireEvent, screen } from "@testing-library/react-native";
import { groupOf, renderWithTsepi, WithGroup } from "#test/renderWithTsepi";
import { seedLisbon } from "@tsepi/core/fixtures";
import { GroupOptionsForm } from "./GroupOptionsForm";

const renderForm = (onPeople = jest.fn(), onDelete = jest.fn()) =>
  renderWithTsepi(
    <WithGroup>
      {(group) => <GroupOptionsForm group={group} onPeople={onPeople} onDelete={onDelete} />}
    </WithGroup>,
    { seed: seedLisbon() },
  );

describe("GroupOptionsForm", () => {
  it("turns category tracking off", async () => {
    const { saved } = await renderForm();
    const toggle = screen.getByLabelText("Track categories");
    expect(toggle).toBeChecked();
    await fireEvent(toggle, "valueChange", false);
    expect(groupOf(saved()).trackCategories).toBe(false);
  });

  it("opens people and delete", async () => {
    const onPeople = jest.fn();
    const onDelete = jest.fn();
    const { user } = await renderForm(onPeople, onDelete);
    await user.press(screen.getByRole("button", { name: /People/ }));
    await user.press(screen.getByRole("button", { name: "Delete group" }));
    expect(onPeople).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
