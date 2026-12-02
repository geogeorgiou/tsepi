import { render, renderHook, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vite-plus/test";
import {
  I18nProvider,
  Trans,
  useCategoryId,
  useCategoryLabel,
  useDeleteGroupBody,
  useLanguage,
  useT,
  useTransferText,
} from "./I18nProvider";

const english = ({ children }: { children: ReactNode }) => (
  <I18nProvider language="en">{children}</I18nProvider>
);

function Label({ category }: { category: string }) {
  return <span>{useCategoryLabel()(category)}</span>;
}

describe("useCategoryLabel", () => {
  it("translates a built-in category id", () => {
    render(
      <I18nProvider language="en">
        <Label category="supermarket" />
      </I18nProvider>,
    );
    expect(screen.getByText("Supermarket")).toBeTruthy();
  });

  it("shows a custom category as it was typed", () => {
    render(
      <I18nProvider language="en">
        <Label category="Ski pass" />
      </I18nProvider>,
    );
    expect(screen.getByText("Ski pass")).toBeTruthy();
  });

  it("shows an inherited object key as typed, not as a lookup", () => {
    render(
      <I18nProvider language="en">
        <Label category="toString" />
      </I18nProvider>,
    );
    expect(screen.getByText("toString")).toBeTruthy();
  });
});

describe("useCategoryId", () => {
  it("maps a typed built-in label to its id", () => {
    const { result } = renderHook(() => useCategoryId(), { wrapper: english });
    expect(result.current("  SUPERMARKET ")).toBe("supermarket");
  });

  it("keeps a custom category as typed", () => {
    const { result } = renderHook(() => useCategoryId(), { wrapper: english });
    expect(result.current("Ski pass")).toBe("Ski pass");
  });
});

describe("useTransferText", () => {
  it.each([
    ["paid", null, "Ana", "You paid Ana"],
    ["paid", "Ana", null, "Ana paid you"],
    ["paid", "Ana", "Ben", "Ana paid Ben"],
    ["pays", null, "Ana", "You pay Ana"],
    ["pays", "Ana", null, "Ana pays you"],
    ["pays", "Ana", "Ben", "Ana pays Ben"],
  ] as const)("%s from %s to %s reads %s", (tense, from, to, text) => {
    const { result } = renderHook(() => useTransferText(), { wrapper: english });
    expect(result.current(tense, from, to)).toBe(text);
  });
});

describe("Trans", () => {
  it("places a component inside the translated sentence", () => {
    render(
      <p>
        <Trans i18nKey="expense.form.perPerson" components={{ amount: <b>9.00 €</b> }} />
      </p>,
      { wrapper: english },
    );
    expect(screen.getByText("9.00 €")).toBeTruthy();
    expect(
      screen.getByText("≈ each", { normalizer: (s) => s.replace(/\s+/g, " ").trim() }),
    ).toBeTruthy();
  });
});

describe("I18nProvider", () => {
  it("switches every string when the language changes", () => {
    function Title() {
      return <h1>{useT()("language.title")}</h1>;
    }
    const { rerender } = render(
      <I18nProvider language="en">
        <Title />
      </I18nProvider>,
    );
    expect(screen.getByText("Choose your language")).toBeTruthy();
    rerender(
      <I18nProvider language="el">
        <Title />
      </I18nProvider>,
    );
    expect(screen.getByText("Διάλεξε γλώσσα")).toBeTruthy();
  });

  it("reports the current language", () => {
    const { result } = renderHook(() => useLanguage(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <I18nProvider language="el">{children}</I18nProvider>
      ),
    });
    expect(result.current).toBe("el");
  });
});

describe("useDeleteGroupBody", () => {
  const greek = ({ children }: { children: ReactNode }) => (
    <I18nProvider language="el">{children}</I18nProvider>
  );

  it("lists expenses, settlements and people", () => {
    const { result } = renderHook(() => useDeleteGroupBody(), { wrapper: english });
    expect(result.current({ expenseCount: 12, settlementCount: 3, memberCount: 4 })).toBe(
      "This wipes the group and everything in it: 12 expenses, 3 settlements and the balances between 4 people. There's no undo and no way to get it back.",
    );
  });

  it("leaves out settlements when there are none", () => {
    const { result } = renderHook(() => useDeleteGroupBody(), { wrapper: english });
    expect(result.current({ expenseCount: 1, settlementCount: 0, memberCount: 2 })).toBe(
      "This wipes the group and everything in it: 1 expense and the balances between 2 people. There's no undo and no way to get it back.",
    );
  });

  it("uses the genitive for people in Greek", () => {
    const { result } = renderHook(() => useDeleteGroupBody(), { wrapper: greek });
    expect(result.current({ expenseCount: 2, settlementCount: 1, memberCount: 3 })).toContain(
      "2 έξοδα, 1 εξόφληση και οι λογαριασμοί μεταξύ 3 ατόμων.",
    );
  });
});
