import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vite-plus/test";
import { TsepiProvider } from "#shared/components/TsepiProvider";
import { useTsepi } from "#shared/hooks/useTsepi";
import { GROUP_ERRORS } from "#shared/utils/group";
import { useNewGroupForm } from "./useNewGroupForm";

const wrapper = ({ children }: { children: ReactNode }) => (
  <TsepiProvider storage={{ load: () => null, save: () => undefined }}>{children}</TsepiProvider>
);

function renderForm() {
  return renderHook(() => ({ form: useNewGroupForm(), groups: useTsepi((s) => s.groups) }), {
    wrapper,
  });
}

describe("useNewGroupForm", () => {
  it("can't submit a pristine form, and shows no error yet", () => {
    const { result } = renderForm();

    expect(result.current.form.canSubmit).toBe(false);
    expect(result.current.form.error).toBeNull();
    let id: string | null = "x";
    act(() => {
      id = result.current.form.submit();
    });
    expect(id).toBeNull();
    expect(result.current.groups).toHaveLength(0);
  });

  it("flags a blank name once something was typed", () => {
    const { result } = renderForm();

    act(() => result.current.form.set.setName("   "));

    expect(result.current.form.error).toBe(GROUP_ERRORS.name);
    expect(result.current.form.canSubmit).toBe(false);
  });

  it("splits people and clamps 'me' to the last name", () => {
    const { result } = renderForm();

    act(() => result.current.form.set.setPeople("Ana, Ben,\nCy"));
    act(() => result.current.form.set.setMeIndex(2));
    act(() => result.current.form.set.setPeople("Ana, Ben"));

    expect(result.current.form.fields.names).toEqual(["Ana", "Ben"]);
    expect(result.current.form.fields.meIndex).toBe(1);
  });

  it("ignores an unknown currency", () => {
    const { result } = renderForm();

    act(() => result.current.form.set.setCurrency("USD"));
    act(() => result.current.form.set.setCurrency("XYZ"));

    expect(result.current.form.fields.currency).toBe("USD");
  });

  it("creates the group, returns its id and resets", () => {
    const { result } = renderForm();
    act(() => result.current.form.set.setName("Lisbon"));
    act(() => result.current.form.set.setPeople("Ana, Ben"));
    act(() => result.current.form.set.setMeIndex(1));
    act(() => result.current.form.set.setCurrency("GBP"));

    let id: string | null = null;
    act(() => {
      id = result.current.form.submit();
    });

    const group = result.current.groups[0]!;
    expect(id).toBe(group.id);
    expect(group).toMatchObject({ name: "Lisbon", currency: "GBP" });
    expect(group.meId).toBe(group.members[1]!.id);
    expect(result.current.form.fields).toMatchObject({ name: "", people: "", names: [] });
  });
});
