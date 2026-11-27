/**
 * Web twins of apps/mobile/src/ui.tsx. Styling comes from the shared recipes in
 * @fairshare/theme/recipes; web-only extras (hover, grid) are added here.
 */
import { currencySymbol, formatCentsParts, formatMoney } from "@fairshare/core";
import { fontSize, orbs, swatchFor, type ColorScheme } from "@fairshare/theme";
import {
  actionButton,
  avatar,
  brandMark,
  button,
  chip,
  cn,
  glassCard,
  input,
  navItem,
  text,
  type ButtonIntent,
  type GlassRadius,
} from "@fairshare/theme/recipes";
import type { LucideIcon } from "lucide-react";
import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";

/* ---------- Glass ---------- */

const InsideGlass = createContext(false);

/**
 * Frosted glass panel: translucent fill, white hairline, backdrop blur. Clips to its radius.
 * Fallbacks are CSS (styles.css): reduced transparency → solid `surface` + `border`; no
 * `backdrop-filter` support → `glassStrong` fill. Never nest glass: an inner Glass renders as a
 * plain box so blurs don't stack.
 */
export function Glass({
  radius,
  strong,
  className,
  children,
  as: Tag = "div",
  ...props
}: HTMLAttributes<HTMLElement> & {
  radius?: GlassRadius;
  strong?: boolean;
  as?: "div" | "section" | "aside" | "nav" | "form" | "header";
}) {
  const nested = useContext(InsideGlass);
  if (import.meta.env.DEV && nested) console.warn("Glass inside Glass: the inner one is plain.");
  return (
    <Tag
      className={
        nested
          ? cn("flex flex-col", className)
          : cn(
              glassCard({ radius, strong }),
              "backdrop-blur-lg backdrop-saturate-150",
              "no-backdrop:bg-glass-strong",
              "reduce-transparency:border-border reduce-transparency:bg-surface reduce-transparency:backdrop-blur-none",
              className,
            )
      }
      {...props}
    >
      <InsideGlass.Provider value>{children}</InsideGlass.Provider>
    </Tag>
  );
}

const darkQuery = "(prefers-color-scheme: dark)";
const subscribeScheme = (cb: () => void) => {
  const mq = matchMedia(darkQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
/** The system colour scheme, for the few things CSS variables can't swap (orb colours). */
export function useColorScheme(): ColorScheme {
  return useSyncExternalStore(
    subscribeScheme,
    () => (matchMedia(darkQuery).matches ? "dark" : "light"),
    () => "light",
  );
}

/**
 * Soft blurred circles of colour behind the glass, fixed to the viewport. Decorative: hidden
 * from screen readers, ignores the pointer, and disappears when transparency is reduced.
 */
export function Orbs({ scale = 1.6 }: { scale?: number }) {
  const scheme = useColorScheme();
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden reduce-transparency:hidden"
    >
      {orbs[scheme].map((o, i) => {
        const size = o.size * scale;
        return (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: size,
              height: size,
              left: `calc(${o.x * 100}% - ${size / 2}px)`,
              top: o.y * scale - size / 2,
              background: o.color,
              opacity: o.opacity,
              filter: `blur(${o.blur * scale}px)`,
            }}
          />
        );
      })}
    </div>
  );
}

/* ---------- Money ---------- */

/**
 * An amount in the glass format, € after the number, tabular digits. `hero` draws the big
 * balance: integer at `size`, muted decimals at ~0.57×, the symbol at 0.5×.
 */
export function Money({
  cents,
  currency = "EUR",
  signed,
  hero,
  size = fontSize["4xl"],
  className,
}: {
  cents: number;
  currency?: string;
  signed?: boolean;
  hero?: boolean;
  /** Integer size: px, or any CSS length such as `clamp(48px, 14vw, 72px)`. */
  size?: number | string;
  className?: string;
}) {
  if (!hero) {
    return (
      <span className={cn("whitespace-nowrap tabular-nums", className)}>
        {formatMoney(cents, currency, { signed })}
      </span>
    );
  }
  const p = formatCentsParts(cents, { signed });
  const { symbol, position } = currencySymbol(currency);
  return (
    <span
      className={cn("font-extrabold tracking-tighter whitespace-nowrap tabular-nums", className)}
      style={{ fontSize: size, lineHeight: 1 }}
      aria-label={formatMoney(cents, currency, { signed })}
    >
      {p.sign}
      {position === "before" && (
        <span className="mr-[0.05em] font-bold" style={{ fontSize: "0.5em" }}>
          {symbol}
        </span>
      )}
      {p.int}
      <span className="text-fg-muted" style={{ fontSize: "0.57em" }}>
        .{p.dec}
      </span>
      {position === "after" && (
        <span className="ml-[0.1em] font-bold" style={{ fontSize: "0.5em" }}>
          {symbol}
        </span>
      )}
    </span>
  );
}

/* ---------- ActionButton ---------- */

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

export function Button({
  intent,
  block,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { intent?: ButtonIntent; block?: boolean }) {
  const b = button({ intent, block });
  return (
    <button
      className={cn(b.root(), b.label(), "min-h-11 whitespace-nowrap", className)}
      {...props}
    />
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className={text({ variant: "label" })}>{label}</span>
      {children}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={input({ class: cn("min-h-11 placeholder:text-fg-muted", className) })}
      {...props}
    />
  );
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={input({ class: cn("min-h-11", className) })} {...props} />;
}

export function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected?: boolean;
  onClick?: () => void;
}) {
  const c = chip({ selected });
  const content = (
    <>
      {selected ? "✓ " : ""}
      {label}
    </>
  );
  return onClick ? (
    <button
      type="button"
      className={cn(c.root(), c.label(), "min-h-11 min-w-11")}
      aria-pressed={selected}
      onClick={onClick}
    >
      {content}
    </button>
  ) : (
    <span className={cn(c.root(), c.label())}>{content}</span>
  );
}

/** Round initial in the member's swatch colour. `size` in px (default 24). Decorative. */
export function Avatar({
  name,
  size = 24,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const a = avatar();
  return (
    <span
      aria-hidden="true"
      className={cn(a.root(), a.label(), className)}
      style={{
        background: swatchFor(name),
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
      }}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

/** Rounded square tile (group initials, category) on a swatch colour. Decorative. */
export function Tile({
  color,
  size = 40,
  children,
  className,
}: {
  color?: string;
  size?: number;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[12px] text-xs font-bold text-on-swatch",
        className,
      )}
      style={{ width: size, height: size, background: color }}
    >
      {children}
    </span>
  );
}

/** 44px round glass button with only an icon; `label` becomes its accessible name. */
export function IconCircle({
  icon: Icon,
  label,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn("shrink-0 rounded-full", className)}
      {...props}
    >
      <Glass radius="full" className="size-11 items-center justify-center">
        <Icon size={20} strokeWidth={2.4} aria-hidden="true" />
      </Glass>
    </button>
  );
}

const pillIntent = {
  primary: "bg-primary font-bold text-on-primary hover:opacity-90",
  default:
    "border border-glass-border bg-glass font-semibold text-fg hover:bg-glass-strong reduce-transparency:border-border reduce-transparency:bg-surface-alt",
} as const;
export type PillIntent = keyof typeof pillIntent;

/** Class string for a 48px labelled pill, for `<a>` and `<button>` alike. */
export const pill = (intent: PillIntent = "default", className?: string) =>
  cn(
    "flex h-12 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[15px] whitespace-nowrap active:opacity-80 disabled:opacity-45",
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

/** One segmented bar of spending by category. Decorative: pair it with a legend or totals. */
export function CategoryBar({
  parts,
  className,
}: {
  parts: { key: string; cents: number; color: string }[];
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={cn("flex h-1.5 gap-[3px]", className)}>
      {parts.length === 0 ? (
        <div className="flex-1 rounded-full bg-fg/10" />
      ) : (
        parts.map((p) => (
          <div
            key={p.key}
            className="rounded-full"
            style={{ flex: p.cents, background: p.color }}
          />
        ))
      )}
    </div>
  );
}

/* ---------- SideNav ---------- */

/**
 * Glass side navigation, `flex: 1 1 220px` up to 260px, for the `flex-wrap` shell in App. Below
 * 840px it spans the full width above the content and its items run in a scrolling row.
 */
export function SideNav({ children }: { children: ReactNode }) {
  return (
    <Glass
      as="nav"
      aria-label="Main"
      className={cn(
        "max-w-[260px] flex-[1_1_220px] gap-1.5 rounded-[28px] px-3.5 py-5",
        "max-[839px]:max-w-none max-[839px]:basis-full max-[839px]:flex-row max-[839px]:items-center max-[839px]:overflow-x-auto max-[839px]:px-2 max-[839px]:py-2",
      )}
    >
      {children}
    </Glass>
  );
}

export function BrandMark() {
  const mark = brandMark();
  return (
    <div className="flex shrink-0 items-center gap-2.5 px-2 pt-1 pb-[18px] max-[839px]:py-0 max-[839px]:pr-3">
      <span
        aria-hidden="true"
        className={cn(mark.root(), mark.label(), "size-9 rounded-[10px] font-extrabold")}
      >
        ⅓
      </span>
      <span className="text-lg font-bold tracking-tight">Fairshare</span>
    </div>
  );
}

/** A side nav link, 44px tall, white icon stroke 2.4; the active one sits on the green pill. */
export function NavLink({
  href,
  active,
  icon: Icon,
  lead,
  label,
}: {
  href: string;
  active?: boolean;
  icon?: LucideIcon;
  /** Shown instead of an icon, e.g. a group's tile. */
  lead?: ReactNode;
  label: string;
}) {
  const n = navItem({ active });
  return (
    <a
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        n.root(),
        n.label(),
        "shrink-0 justify-start rounded-[14px] text-[15px]",
        !active && "hover:bg-glass",
      )}
    >
      {Icon ? <Icon size={20} strokeWidth={2.4} aria-hidden="true" /> : lead}
      <span className="truncate">{label}</span>
    </a>
  );
}

/** "×" delete button, 44×44; give it an `aria-label`. */
export function IconButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className="flex size-11 shrink-0 items-center justify-center rounded-full text-xl leading-none text-fg-muted hover:bg-glass hover:text-danger"
      {...props}
    >
      ×
    </button>
  );
}
