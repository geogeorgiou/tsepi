import { actionButton } from "@fairshare/theme/recipes";
import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { Glass } from "./Glass";

/** Round glass quick action with a label underneath. Icon: Lucide, stroke 2.6. */
export function ActionButton({
  icon: Icon,
  label,
  intent,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: LucideIcon;
  label: string;
  intent?: "default" | "primary";
}) {
  const a = actionButton({ intent });
  const icon = (
    <Icon
      size={22}
      strokeWidth={2.6}
      aria-hidden="true"
      className={intent === "primary" ? "text-on-primary" : "text-fg"}
    />
  );
  return (
    <button type="button" className={a.root({ class: className })} {...props}>
      {intent === "primary" ? (
        <span className={a.circle()}>{icon}</span>
      ) : (
        <Glass radius="full" className={a.circle()}>
          {icon}
        </Glass>
      )}
      <span className={a.label()}>{label}</span>
    </button>
  );
}
