import { useTsepi } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { useEffect, useState } from "react";
import { Glass } from "#shared/components/Glass";

const VISIBLE_MS = 5000;

export function DeletedGroupNotice() {
  const deleted = useTsepi((s) => s.deletedGroup);
  const [shown, setShown] = useState<number | null>(null);
  const t = useT();

  useEffect(() => {
    if (!deleted) return;
    setShown(deleted.count);
    const timer = setTimeout(() => setShown(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [deleted]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center px-4"
    >
      {deleted && shown === deleted.count && (
        <Glass
          strong
          radius="full"
          className="px-5 py-3 text-sm font-semibold no-backdrop:bg-surface"
        >
          {t("group.deleteDialog.done", { name: deleted.groupName })}
        </Glass>
      )}
    </div>
  );
}
