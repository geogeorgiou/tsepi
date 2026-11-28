const EMOJI: Record<string, string> = {
  food: "🍽️",
  supermarket: "🛒",
  gas: "⛽",
};

export function categoryEmoji(category?: string): string {
  if (!category) return "🧾";
  return EMOJI[category.trim().toLowerCase()] ?? "🏷️";
}
