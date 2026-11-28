import { afterEach, describe, expect, it } from "vite-plus/test";
import { ADD_ID, reveal, SETTLE_ID } from "./reveal";

afterEach(() => {
  document.body.innerHTML = "";
});

function page() {
  document.body.innerHTML = `
    <button id="elsewhere">Elsewhere</button>
    <form id="${ADD_ID}">
      <h2 id="${ADD_ID}-heading" tabindex="-1">Add expense</h2>
      <input id="what" />
      <input id="amount" />
    </form>
    <section id="${SETTLE_ID}">
      <h2 id="${SETTLE_ID}-heading" tabindex="-1">Settle up</h2>
      <button>Mark as paid</button>
    </section>`;
  document.getElementById("elsewhere")!.focus();
}

describe("reveal", () => {
  it("focuses the add form's first input", () => {
    page();
    reveal(ADD_ID);
    expect(document.activeElement?.id).toBe("what");
  });

  it("focuses the Settle up heading", () => {
    page();
    reveal(SETTLE_ID);
    expect(document.activeElement?.id).toBe("settle-up-heading");
  });

  it("does nothing for a section that isn't on the page", () => {
    page();
    expect(() => reveal("nowhere")).not.toThrow();
    expect(document.activeElement?.id).toBe("elsewhere");
  });
});
