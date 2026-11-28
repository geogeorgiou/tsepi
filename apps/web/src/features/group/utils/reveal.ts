export const ADD_ID = "add-expense";
export const SETTLE_ID = "settle-up";

/** Scrolls a section into view and moves focus to it (its first field or heading). */
export function reveal(sectionId: string) {
  const section = document.getElementById(sectionId);
  if (!section) return;
  section.scrollIntoView({ behavior: "smooth", block: "start" });
  const target =
    sectionId === ADD_ID
      ? section.querySelector<HTMLElement>("input")
      : document.getElementById(`${sectionId}-heading`);
  target?.focus({ preventScroll: true });
}
