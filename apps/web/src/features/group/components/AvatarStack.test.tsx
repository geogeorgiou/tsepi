import type { Member } from "@tsepi/core";
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { renderWithTsepi } from "#test/renderWithTsepi";
import { AvatarStack } from "./AvatarStack";

const people = (...names: string[]): Member[] => names.map((name) => ({ id: name, name }));

describe("AvatarStack", () => {
  it("shows everyone in a small group, with no badge", async () => {
    renderWithTsepi(<AvatarStack members={people("Ana", "Ben", "Cleo")} />);
    expect(await screen.findByRole("img", { name: "3 people" })).toHaveTextContent(/^ABC$/);
  });

  it("shows at most four avatars and badges the rest", async () => {
    renderWithTsepi(<AvatarStack members={people("Ana", "Ben", "Cleo", "Dan", "Eve", "Finn")} />);
    expect(await screen.findByRole("img", { name: "6 people" })).toHaveTextContent(/^ABCD\+2$/);
  });
});
