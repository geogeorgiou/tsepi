import { screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { App } from "./App";
import { renderWithTsepi, type SeedDispatch } from "#test/renderWithTsepi";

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
    renderWithTsepi(<App />);
    expect(await screen.findByRole("heading", { name: "New group" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
    expect(within(nav()).queryByText("Groups")).not.toBeInTheDocument();
  });

  it("follows the hash from home to the new group form to a new group", async () => {
    const { user } = renderWithTsepi(<App />, { seed: oneGroup });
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
    renderWithTsepi(<App />, { seed: oneGroup });
    expect(await screen.findByRole("heading", { name: "Groups" })).toBeInTheDocument();
    expect(location.hash).toBe("#/");
  });

  it("marks the active nav item as the current page", async () => {
    const { user } = renderWithTsepi(<App />, { seed: oneGroup });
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

  describe("language", () => {
    it("asks for a language first when none is saved, even with existing data", async () => {
      const { user, saved } = renderWithTsepi(<App />, { seed: oneGroup, language: null });

      expect(
        await screen.findByRole("heading", { name: "Choose your language" }),
      ).toBeInTheDocument();
      expect(screen.queryByRole("navigation", { name: "Main" })).not.toBeInTheDocument();
      expect(screen.getByRole("radio", { name: "English" })).toBeChecked();

      await user.click(screen.getByRole("radio", { name: "Ελληνικά" }));
      expect(screen.getByRole("heading", { name: "Διάλεξε γλώσσα" })).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Συνέχεια" }));
      expect(await screen.findByRole("heading", { name: "Ομάδες" })).toBeInTheDocument();
      expect(saved().language).toBe("el");
      expect(saved().groups).toHaveLength(1);
    });

    it("skips the language screen once a language is saved", async () => {
      renderWithTsepi(<App />, { seed: oneGroup });
      expect(await screen.findByRole("heading", { name: "Groups" })).toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: "Choose your language" }),
      ).not.toBeInTheDocument();
    });

    it("switches to Greek from the language picker on Home", async () => {
      const { user, saved } = renderWithTsepi(<App />, { seed: oneGroup });
      await screen.findByRole("heading", { name: "Groups" });

      const picker = screen.getByRole("button", { name: "English" });
      expect(picker).toHaveAttribute("title", "Language");
      await user.click(picker);
      await user.click(screen.getByRole("radio", { name: "Ελληνικά" }));

      expect(await screen.findByRole("heading", { name: "Ομάδες" })).toBeInTheDocument();
      expect(
        within(screen.getByRole("navigation", { name: "Κύριο μενού" })).getByRole("link", {
          name: "Αρχική",
        }),
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Ελληνικά" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Γλώσσα: Ελληνικά" })).toHaveTextContent("ΕΛ");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(saved().language).toBe("el");
    });
  });
});
