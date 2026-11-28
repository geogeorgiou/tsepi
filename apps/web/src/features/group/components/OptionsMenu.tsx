import type { Group } from "@fairshare/core";
import { useFairshare } from "@fairshare/core/react";
import { Ellipsis } from "lucide-react";
import { useEffect, useRef } from "react";
import { Glass } from "../../shared/components/Glass";
import { href, navigate } from "../../shared/utils/routes";

/** The "⋯" circle: track categories and delete the group. Closes on outside click or Escape. */
export function OptionsMenu({ group }: { group: Group }) {
  const { dispatch } = useFairshare();
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (e: Event) => {
      const el = ref.current;
      if (!el?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !el.contains(e.target as Node)) {
        el.open = false;
      }
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details ref={ref} className="relative shrink-0">
      <summary
        aria-label="Group options"
        className="flex cursor-pointer list-none rounded-full [&::-webkit-details-marker]:hidden"
      >
        <Glass radius="full" className="size-11 items-center justify-center">
          <Ellipsis size={20} strokeWidth={2.4} aria-hidden="true" />
        </Glass>
      </summary>
      <Glass
        strong
        radius="lg"
        className="absolute top-13 right-0 z-10 w-60 gap-1 p-2 no-backdrop:bg-surface"
      >
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 text-sm font-medium hover:bg-glass">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={group.trackCategories}
            onChange={(e) =>
              dispatch({ type: "setTrackCategories", groupId: group.id, enabled: e.target.checked })
            }
          />
          Track categories
        </label>
        <button
          type="button"
          className="flex min-h-11 items-center rounded-md px-3 text-left text-sm font-semibold text-danger hover:bg-glass"
          onClick={() => {
            if (!confirm(`Delete "${group.name}"?`)) return;
            dispatch({ type: "deleteGroup", groupId: group.id });
            navigate(href.home);
          }}
        >
          Delete group
        </button>
      </Glass>
    </details>
  );
}
