import { describe, expect, it } from "vite-plus/test";
import { EXPENSE_ERRORS, expenseSchema } from "./expense";

const schema = expenseSchema(["ana", "ben", "cleo"]);
const valid = {
  description: "Dinner",
  amountCents: 900,
  paidBy: "ana",
  splitAmong: ["ana", "ben"],
};
const messages = (input: unknown) => {
  const r = schema.safeParse(input);
  return r.success ? [] : r.error.issues.map((i) => i.message);
};

describe("expenseSchema", () => {
  it("accepts a positive amount paid by a member and split among two or more members", () => {
    expect(messages(valid)).toEqual([]);
    expect(messages({ ...valid, splitAmong: ["ana", "ben", "cleo"], category: "Food" })).toEqual(
      [],
    );
  });

  it("rejects splitting among fewer than two distinct members", () => {
    for (const splitAmong of [[], ["ana"], ["ben"], ["ana", "ana"]]) {
      expect(messages({ ...valid, splitAmong })).toEqual([EXPENSE_ERRORS.split]);
    }
  });

  it("rejects a split that names someone outside the group", () => {
    expect(messages({ ...valid, splitAmong: ["ana", "dan"] })).toEqual([EXPENSE_ERRORS.split]);
  });

  it("rejects a payer outside the group", () => {
    expect(messages({ ...valid, paidBy: "dan" })).toEqual([EXPENSE_ERRORS.paidBy]);
  });

  it("rejects a missing, zero, negative or fractional amount", () => {
    for (const amountCents of [null, 0, -100, 1.5]) {
      expect(messages({ ...valid, amountCents })).toEqual([EXPENSE_ERRORS.amount]);
    }
  });
});
