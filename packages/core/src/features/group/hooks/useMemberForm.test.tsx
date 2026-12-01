import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vite-plus/test";
import { TsepiProvider } from "#shared/components/TsepiProvider";
import { useTsepi, useTsepiActions } from "#shared/hooks/useTsepi";
import type { Group } from "#shared/types";
import { MEMBER_ERRORS } from "#shared/utils/group";
import { useMemberForm } from "./useMemberForm";

const wrapper = ({ children }: { children: ReactNode }) => (
  <TsepiProvider storage={{ load: () => null, save: () => undefined }}>{children}</TsepiProvider>
);

const NO_GROUP: Group = {
  id: "",
  name: "",
  currency: "EUR",
  members: [],
  expenses: [],
  trackCategories: false,
  categories: [],
  createdAt: 0,
};

function renderForm() {
  const hook = renderHook(
    () => {
      const group = useTsepi((s) => s.groups[0]) ?? NO_GROUP;
      return { group, actions: useTsepiActions(), form: useMemberForm(group) };
    },
    { wrapper },
  );
  act(() => {
    hook.result.current.actions.createGroup("Lisbon", ["Ana", "Ben"]);
  });
  return hook;
}

describe("useMemberForm", () => {
  it("shows no error while empty", () => {
    const { result } = renderForm();

    expect(result.current.form.error).toBeNull();
    expect(result.current.form.canSubmit).toBe(false);
  });

  it("rejects a name already in the group, ignoring case and spacing", () => {
    const { result } = renderForm();

    act(() => result.current.form.set.setName("  ana "));

    expect(result.current.form.error).toBe(MEMBER_ERRORS.duplicate);
    expect(result.current.form.canSubmit).toBe(false);
  });

  it("adds the member and resets", () => {
    const { result } = renderForm();

    act(() => result.current.form.set.setName("Cy"));
    act(() => {
      result.current.form.submit();
    });

    expect(result.current.group.members.map((m) => m.name)).toEqual(["Ana", "Ben", "Cy"]);
    expect(result.current.form.fields.name).toBe("");
  });
});
