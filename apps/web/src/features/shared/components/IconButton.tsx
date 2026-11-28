import type { ButtonHTMLAttributes } from "react";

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
