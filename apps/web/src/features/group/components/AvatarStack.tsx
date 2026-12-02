import { avatarStack, type Member } from "@tsepi/core";
import { useT } from "@tsepi/i18n";
import { cn } from "@tsepi/theme/recipes";
import { Avatar } from "#shared/components/Avatar";

export function AvatarStack({ members }: { members: Member[] }) {
  const t = useT();
  const { shown, hiddenCount } = avatarStack(members);
  return (
    <div
      className="relative flex"
      aria-label={t("group.memberCount", { count: members.length })}
      role="img"
    >
      {shown.map((m, i) => (
        <Avatar
          key={m.id}
          name={m.name}
          size={32}
          className={cn("border-2 border-canvas", i > 0 && "-ml-2.5")}
        />
      ))}
      {hiddenCount > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-canvas bg-primary px-1 text-[10px] leading-none font-bold text-on-primary">
          +{hiddenCount}
        </span>
      )}
    </div>
  );
}
