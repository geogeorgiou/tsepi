import type { Group } from "@tsepi/core";
import { useTsepiActions } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { Ellipsis } from "lucide-react";
import { useRef, useState } from "react";
import { DeleteGroupDialog } from "#shared/components/DeleteGroupDialog";
import { Glass } from "#shared/components/Glass";
import { useDismissDetails } from "#shared/hooks/useDismissDetails";
import { href, navigate } from "#shared/utils/routes";

export function OptionsMenu({ group }: { group: Group }) {
  const { setTrackCategories } = useTsepiActions();
  const ref = useRef<HTMLDetailsElement>(null);
  const [deleting, setDeleting] = useState(false);
  const t = useT();
  useDismissDetails(ref);

  return (
    <>
      <details ref={ref} className="relative shrink-0">
        <summary
          aria-label={t("group.options")}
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
              className="m-0 size-4 shrink-0 accent-primary"
              checked={group.trackCategories}
              onChange={(e) => setTrackCategories(group.id, e.target.checked)}
            />
            {t("group.trackCategories")}
          </label>
          <button
            type="button"
            className="flex min-h-11 items-center rounded-md px-3 text-left text-sm font-semibold text-danger hover:bg-glass"
            aria-haspopup="dialog"
            onClick={() => {
              if (ref.current) ref.current.open = false;
              setDeleting(true);
            }}
          >
            {t("group.deleteGroup")}
          </button>
        </Glass>
      </details>
      <DeleteGroupDialog
        groupId={group.id}
        open={deleting}
        onClose={() => setDeleting(false)}
        onDeleted={() => navigate(href.home)}
      />
    </>
  );
}
