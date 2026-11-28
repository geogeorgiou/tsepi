import { screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { App } from "./App";
import { renderWithFairshare, type SeedDispatch } from "../test/renderWithFairshare";

afterEach(() => {
  location.hash = "";
});

const oneGroup = (dispatch: SeedDispatch) => {
  dispatch({
    type: "createGroup",
    id: "flat",
    name: "Flat",
    memberNames: ["Me", "Dana"],
    me: "Me",
  });
};

const nav = () => screen.getByRole("navigation", { name: "Main" });

describe("App", () => {
  it("opens on the new group form when there are no groups", async () => {
    renderWithFairshare(<App />);
    expect(await screen.findByRole("heading", { name: "New group" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
    expect(within(nav()).queryByText("Groups")).not.toBeInTheDocument();
  });

  it("follows the hash from home to the new group form to a new group", async () => {
    const { user } = renderWithFairshare(<App />, { seed: oneGroup });
    expect(await screen.findByRole("heading", { name: "Groups" })).toBeInTheDocument();

    await user.click(within(nav()).getByRole("link", { name: "New group" }));
    expect(await screen.findByRole("heading", { name: "New group" })).toBeInTheDocument();
    expect(location.hash).toBe("#/new");

    await user.type(screen.getByLabelText("Group name"), "Lisbon trip");
    await user.click(screen.getByRole("button", { name: "Create group" }));
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "Lisbon trip · 0 expenses",
    );
    expect(location.hash).toMatch(/^#\/group\/.+/);
    expect(within(nav()).getByRole("link", { name: /Lisbon trip/ })).toHaveAttribute(
      "href",
      location.hash,
    );

    await user.click(within(nav()).getByRole("link", { name: "Home" }));
    expect(await screen.findByRole("region", { name: /Net across/ })).toBeInTheDocument();
  });

  it("falls back to home for a group that doesn't exist", async () => {
    location.hash = "#/group/missing";
    renderWithFairshare(<App />, { seed: oneGroup });
    expect(await screen.findByRole("heading", { name: "Groups" })).toBeInTheDocument();
    expect(location.hash).toBe("#/");
  });

  it("marks the active nav item as the current page", async () => {
    const { user } = renderWithFairshare(<App />, { seed: oneGroup });
    await screen.findByRole("heading", { name: "Groups" });
    const current = () =>
      within(nav())
        .getAllByRole("link")
        .filter((a) => a.getAttribute("aria-current") === "page")
        .map((a) => a.textContent);
    expect(current()).toEqual(["Home"]);

    await user.click(within(nav()).getByRole("link", { name: /Flat/ }));
    await screen.findByRole("heading", { level: 1 });
    expect(current()).toEqual(["FLFlat"]);
  });
});
