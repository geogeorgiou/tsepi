export type BalanceWord = "settled" | "get back" | "gets back" | "owe" | "owes";

export function balanceWord(cents: number, isMe: boolean): BalanceWord {
  const rounded = Math.round(cents);
  if (rounded === 0) return "settled";
  if (rounded > 0) return isMe ? "get back" : "gets back";
  return isMe ? "owe" : "owes";
}
