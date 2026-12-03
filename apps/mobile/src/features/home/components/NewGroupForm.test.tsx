import { screen } from "@testing-library/react-native";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { NewGroupForm } from "./NewGroupForm";

describe("NewGroupForm", () => {
  it("creates the group with its people, me and currency", async () => {
    const onCreated = jest.fn();
    const { user, saved } = await renderWithTsepi(<NewGroupForm onCreated={onCreated} />);

    const create = screen.getByRole("button", { name: "Create group" });
    expect(create).toBeDisabled();
    await user.type(screen.getByLabelText("Group name"), "Lisbon trip");
    await user.type(screen.getByLabelText("People (comma separated)"), "Ana, Ben, Cleo");
    await user.press(screen.getByRole("button", { name: "Ben" }));
    await user.press(screen.getByRole("button", { name: "Currency" }));
    await user.press(screen.getByRole("button", { name: "GBP" }));
    await user.press(create);

    const [group] = saved().groups;
    expect(group).toMatchObject({ name: "Lisbon trip", currency: "GBP" });
    expect(group!.members.map((m) => m.name)).toEqual(["Ana", "Ben", "Cleo"]);
    expect(group!.members.find((m) => m.id === group!.meId)?.name).toBe("Ben");
    expect(onCreated).toHaveBeenCalledWith(group!.id);
  });

  it("asks which one is you only once people are typed", async () => {
    const { user } = await renderWithTsepi(<NewGroupForm onCreated={jest.fn()} />);
    expect(screen.queryByText("Which one is you?")).not.toBeOnTheScreen();
    await user.type(screen.getByLabelText("People (comma separated)"), "Ana");
    expect(screen.getByText("Which one is you?")).toBeOnTheScreen();
  });
});
