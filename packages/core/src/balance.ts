export type BalanceWord = "settled" | "get back" | "gets back" | "owe" | "owes";

/**
 * The word shown next to a signed balance, so colour is never the only cue:
 * "get back" / "owe" for me, "gets back" / "owes" for anyone else, "settled" at zero.
 */
export function balanceWord(cents: number, isMe: boolean): BalanceWord {
  const rounded = Math.round(cents);
  if (rounded === 0) return "settled";
  if (rounded > 0) return isMe ? "get back" : "gets back";
  return isMe ? "owe" : "owes";
}
