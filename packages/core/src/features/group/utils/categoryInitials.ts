export function categoryInitials(category: string): string {
  const words = category.trim().split(/\s+/);
  const letters =
    words.length > 1
      ? words[0]!.charAt(0) + words[1]!.charAt(0)
      : category.charAt(0) + category.slice(-1);
  return letters.toUpperCase();
}
