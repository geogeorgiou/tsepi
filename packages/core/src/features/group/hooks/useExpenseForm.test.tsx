import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vite-plus/test";
import { TsepiProvider } from "#shared/components/TsepiProvider";
import { useTsepi } from "#shared/hooks/useTsepi";
import type { Group, Member } from "#shared/types";
import { STORAGE_VERSION } from "#shared/utils/tsepiStore";
import { initialState, reducer } from "#shared/utils/store";
import { useExpenseForm } from "./useExpenseForm";

const lisbon = (): Group =>
  reducer(initialState, {
    type: "createGroup",
    id: "g",
    name: "Lisbon",
    memberNames: ["Ana", "Ben", "Cy"],
  }).groups[0]!;

const withMembers = (group: Group, members: Member[]): Group => ({ ...group, members });

const wrapper = ({ children }: { children: ReactNode }) => (
  <TsepiProvider storage={{ load: () => null, save: () => undefined }}>{children}</TsepiProvider>
);

function renderForm(group: Group) {
  return renderHook(({ group }: { group: Group }) => useExpenseForm(group), {
    initialProps: { group },
    wrapper,
  });
}

describe("useExpenseForm with changing members", () => {
  it("includes a member added mid-draft in the split", () => {
    const group = lisbon();
    const { result, rerender } = renderForm(group);
    const dee = { id: "dee", name: "Dee" };

    rerender({ group: withMembers(group, [...group.members, dee]) });

    expect(result.current.fields.splitAmong).toEqual([...group.members.map((m) => m.id), "dee"]);
  });

  it("drops a removed member from the split", () => {
    const group = lisbon();
    const [ana, ben, cy] = group.members as [Member, Member, Member];
    const { result, rerender } = renderForm(group);

    rerender({ group: withMembers(group, [ana, cy]) });

    expect(result.current.fields.splitAmong).toEqual([ana.id, cy.id]);
    expect(result.current.fields.splitAmong).not.toContain(ben.id);
  });

  it("falls back to the first member when the chosen payer is removed", () => {
    const group = lisbon();
    const [ana, ben, cy] = group.members as [Member, Member, Member];
    const { result, rerender } = renderForm(group);
    act(() => result.current.set.setPaidBy(ben.id));
    expect(result.current.fields.paidBy).toBe(ben.id);

    rerender({ group: withMembers(group, [cy, ana]) });

    expect(result.current.fields.paidBy).toBe(cy.id);
  });

  it("keeps the chosen payer while they are still a member", () => {
    const group = lisbon();
    const [, ben] = group.members as [Member, Member, Member];
    const { result, rerender } = renderForm(group);
    act(() => result.current.set.setPaidBy(ben.id));

    rerender({ group: withMembers(group, [...group.members, { id: "dee", name: "Dee" }]) });

    expect(result.current.fields.paidBy).toBe(ben.id);
  });

  it("keeps an exclusion when another member is added", () => {
    const group = lisbon();
    const [ana, ben, cy] = group.members as [Member, Member, Member];
    const { result, rerender } = renderForm(group);
    act(() => result.current.set.toggleSplitMember(ben.id));

    rerender({ group: withMembers(group, [...group.members, { id: "dee", name: "Dee" }]) });

    expect(result.current.fields.splitAmong).toEqual([ana.id, cy.id, "dee"]);
  });

  it("toggles a member back in, and submitting clears exclusions", () => {
    const group = lisbon();
    const [ana, ben, cy] = group.members as [Member, Member, Member];
    const { result } = renderForm(group);

    act(() => result.current.set.toggleSplitMember(ben.id));
    act(() => result.current.set.toggleSplitMember(ben.id));
    expect(result.current.fields.splitAmong).toEqual([ana.id, ben.id, cy.id]);

    act(() => result.current.set.toggleSplitMember(cy.id));
    act(() => result.current.set.setAmount("30"));
    let submitted: true | null = null;
    act(() => {
      submitted = result.current.submit();
    });

    expect(submitted).toBe(true);
    expect(result.current.fields.splitAmong).toEqual([ana.id, ben.id, cy.id]);
  });
});

describe("useExpenseForm custom category", () => {
  it("saves the id the app maps a typed category to", async () => {
    const state = reducer(
      reducer(initialState, {
        type: "createGroup",
        id: "g",
        name: "Lisbon",
        memberNames: ["Ana", "Ben"],
      }),
      { type: "setTrackCategories", groupId: "g", enabled: true },
    );
    const stored = JSON.stringify({ state, version: STORAGE_VERSION });
    const { result } = renderHook(
      () => {
        const group = useTsepi((s) => s.groups[0]);
        const form = useExpenseForm(group ?? state.groups[0]!, {
          categoryId: (typed) => (typed === "Φαγητό" ? "food" : typed),
        });
        return { form, expenses: group?.expenses ?? [] };
      },
      {
        wrapper: ({ children }: { children: ReactNode }) => (
          <TsepiProvider storage={{ load: () => stored, save: () => undefined }}>
            {children}
          </TsepiProvider>
        ),
      },
    );
    await waitFor(() => expect(result.current.expenses).toEqual([]));

    act(() => result.current.form.set.setCategory("other"));
    act(() => result.current.form.set.setCustomCategory(" Φαγητό "));
    act(() => result.current.form.set.setAmount("10"));
    act(() => {
      result.current.form.submit();
    });

    await waitFor(() => expect(result.current.expenses[0]?.category).toBe("food"));
  });
});

describe("useExpenseForm default payer", () => {
  it("starts as me when the group has me set", () => {
    const group = lisbon();
    const [, ben] = group.members as [Member, Member, Member];
    const { result } = renderForm({ ...group, meId: ben.id });

    expect(result.current.fields.paidBy).toBe(ben.id);
  });

  it("starts as the first member when me is not set", () => {
    const group = lisbon();
    const [ana] = group.members as [Member, Member, Member];
    const { result } = renderForm(group);

    expect(result.current.fields.paidBy).toBe(ana.id);
  });

  it("falls back to the first member when me is no longer a member", () => {
    const group = lisbon();
    const [ana] = group.members as [Member, Member, Member];
    const { result } = renderForm({ ...group, meId: "gone" });

    expect(result.current.fields.paidBy).toBe(ana.id);
  });
});
