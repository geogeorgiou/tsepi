/**
 * Web twins of apps/mobile/src/ui.tsx. Styling comes from the shared recipes in
 * @fairshare/theme/recipes; web-only extras (hover, grid) are added here.
 */
import { currencySymbol, formatCentsParts, formatMoney } from "@fairshare/core";
import { fontSize, orbs, swatchFor, type ColorScheme } from "@fairshare/theme";
import {
  actionButton,
  avatar,
  button,
  chip,
  cn,
  glassCard,
  input,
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
  size?: number;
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
  return (
    <span
      className={cn("font-extrabold tracking-tighter whitespace-nowrap tabular-nums", className)}
      style={{ fontSize: size, lineHeight: 1 }}
      aria-label={formatMoney(cents, currency, { signed })}
    >
      {p.sign}
      {p.int}
      <span className="text-fg-muted" style={{ fontSize: Math.round(size * 0.57) }}>
        .{p.dec}
      </span>
      <span className="ml-1.5 font-bold" style={{ fontSize: Math.round(size * 0.5) }}>
        {currencySymbol(currency)}
      </span>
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
  return <button className={cn(b.root(), b.label(), "whitespace-nowrap", className)} {...props} />;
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
    <input className={input({ class: cn("placeholder:text-fg-muted", className) })} {...props} />
  );
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={input({ class: className })} {...props} />;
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
    <button type="button" className={cn(c.root(), c.label())} onClick={onClick}>
      {content}
    </button>
  ) : (
    <span className={cn(c.root(), c.label())}>{content}</span>
  );
}

export function Avatar({ name }: { name: string }) {
  const a = avatar();
  return (
    <span className={cn(a.root(), a.label())} style={{ background: swatchFor(name) }}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

/** Small "×" delete button. */
export function IconButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="ml-auto rounded-sm px-2 py-1 text-lg leading-none text-fg-muted hover:bg-surface-alt hover:text-danger"
      {...props}
    >
      ×
    </button>
  );
}
