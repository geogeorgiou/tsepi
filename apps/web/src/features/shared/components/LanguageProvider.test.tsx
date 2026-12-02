import { waitFor } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { renderWithTsepi } from "#test/renderWithTsepi";

describe("LanguageProvider", () => {
  it("marks the page with the saved language", async () => {
    renderWithTsepi(<p />, {
      seed: (dispatch) => dispatch({ type: "setLanguage", language: "el" }),
    });
    await waitFor(() => expect(document.documentElement.lang).toBe("el"));
  });

  it("falls back to English for an unknown language", async () => {
    renderWithTsepi(<p />, {
      seed: (dispatch) => dispatch({ type: "setLanguage", language: "xx" }),
    });
    await waitFor(() => expect(document.documentElement.lang).toBe("en"));
  });
});
