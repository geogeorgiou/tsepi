export const MAX_AVATARS = 4;

export function avatarStack<T>(members: readonly T[], max = MAX_AVATARS) {
  return { shown: members.slice(0, max), hiddenCount: Math.max(0, members.length - max) };
}
