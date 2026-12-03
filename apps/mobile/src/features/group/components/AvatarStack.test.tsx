import { screen } from "@testing-library/react-native";
import type { Member } from "@tsepi/core";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { AvatarStack } from "./AvatarStack";

const people = (...names: string[]): Member[] => names.map((name) => ({ id: name, name }));

describe("AvatarStack", () => {
  it("shows everyone in a small group, with no badge", async () => {
    await renderWithTsepi(<AvatarStack members={people("Ana", "Ben", "Cleo")} />);
    expect(screen.getByLabelText("3 people")).toHaveTextContent(/^ABC$/);
  });

  it("shows at most four avatars and badges the rest", async () => {
    await renderWithTsepi(
      <AvatarStack members={people("Ana", "Ben", "Cleo", "Dan", "Eve", "Finn")} />,
    );
    expect(screen.getByLabelText("6 people")).toHaveTextContent(/^ABCD\+2$/);
  });
});
