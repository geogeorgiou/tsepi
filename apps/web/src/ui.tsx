/**
 * Web twins of apps/mobile/src/ui.tsx. Styling comes from the shared recipes in
 * @fairshare/theme/recipes; web-only extras (hover, grid) are added here.
 */
import { swatchFor } from "@fairshare/theme";
import { avatar, button, chip, cn, input, text, type ButtonIntent } from "@fairshare/theme/recipes";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";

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
