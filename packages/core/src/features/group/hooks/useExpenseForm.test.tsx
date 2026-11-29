import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vite-plus/test";
import { FairshareProvider } from "#shared/components/FairshareProvider";
import type { Group, Member } from "#shared/types";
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
  <FairshareProvider storage={{ load: () => null, save: () => undefined }}>
    {children}
  </FairshareProvider>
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
    let submitted = false;
    act(() => {
      submitted = result.current.submit();
    });

    expect(submitted).toBe(true);
    expect(result.current.fields.splitAmong).toEqual([ana.id, ben.id, cy.id]);
  });
});
