export type BalanceWord = "settled" | "getBack" | "getsBack" | "owe" | "owes";

export function balanceWord(cents: number, isMe: boolean): BalanceWord {
  const rounded = Math.round(cents);
  if (rounded === 0) return "settled";
  if (rounded > 0) return isMe ? "getBack" : "getsBack";
  return isMe ? "owe" : "owes";
}
