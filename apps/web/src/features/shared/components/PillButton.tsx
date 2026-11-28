import { cn } from "@fairshare/theme/recipes";
import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

const pillIntent = {
  primary: "bg-primary font-bold text-on-primary hover:opacity-90",
  default:
    "border border-glass-border bg-glass font-semibold text-fg hover:bg-glass-strong reduce-transparency:border-border reduce-transparency:bg-surface-alt",
} as const;
export type PillIntent = keyof typeof pillIntent;

/** Class string for a 48px labelled pill, for `<a>` and `<button>` alike. */
export const pill = (intent: PillIntent = "default", className?: string) =>
  cn(
    "flex h-12 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-md whitespace-nowrap active:opacity-80 disabled:opacity-45",
    pillIntent[intent],
    className,
  );

/**
 * Labelled action pill (web hero and group actions), icon stroke 2.6. A flat translucent fill
 * rather than Glass: these sit on glass panels, and glass never nests.
 */
export function PillButton({
  icon: Icon,
  label,
  intent,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: LucideIcon;
  label: string;
  intent?: PillIntent;
}) {
  return (
    <button type="button" className={pill(intent, className)} {...props}>
      <Icon size={20} strokeWidth={2.6} aria-hidden="true" />
      {label}
    </button>
  );
}
