import { formatMoney, groupDeletionSummary } from "@tsepi/core";
import { useTsepi, useTsepiActions } from "@tsepi/core/react";
import { useDeleteGroupBody, useT } from "@tsepi/i18n";
import { text } from "@tsepi/theme/recipes";
import { TriangleAlert } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "./Button";
import { Glass } from "./Glass";
import { Input } from "./Input";

export function DeleteGroupDialog({
  groupId,
  open,
  onClose,
  onDeleted,
}: {
  groupId: string;
  open: boolean;
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const keep = useRef<HTMLButtonElement>(null);
  const group = useTsepi((s) => s.groups.find((g) => g.id === groupId));
  const { deleteGroup } = useTsepiActions();
  const t = useT();
  const body = useDeleteGroupBody();
  const id = useId();
  const [acknowledged, setAcknowledged] = useState(false);
  const [typed, setTyped] = useState("");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      setAcknowledged(false);
      setTyped("");
      el.showModal();
      keep.current?.focus();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  if (!group) return null;

  const summary = groupDeletionSummary(group);
  const unsettled = summary.unsettledCents > 0;
  const canDelete = acknowledged && (!unsettled || typed.trim() === group.name.trim());

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-body`}
      className="m-auto w-[min(440px,calc(100%-32px))] bg-transparent p-0 text-fg backdrop:bg-scrim"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <Glass
        as="form"
        strong
        className="gap-4 p-6 no-backdrop:bg-surface"
        onSubmit={(e) => {
          e.preventDefault();
          if (!canDelete) return;
          ref.current?.close();
          deleteGroup(group.id);
          onDeleted?.();
        }}
      >
        <span className="flex size-12 items-center justify-center rounded-full border border-danger-border bg-danger-soft text-danger">
          <TriangleAlert size={24} strokeWidth={2.4} aria-hidden="true" />
        </span>
        <h2 id={`${id}-title`} className="text-lg font-bold">
          {t("group.deleteDialog.title", { name: group.name })}
        </h2>
        <div id={`${id}-body`} className="flex flex-col gap-2">
          <p className={text({ variant: "muted" })}>{body(summary)}</p>
          <p className={text({ variant: "muted" })}>{t("group.deleteDialog.square")}</p>
        </div>

        {unsettled && (
          <p
            role="alert"
            className="rounded-md border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-danger"
          >
            {t("group.deleteDialog.unsettled", {
              amount: formatMoney(summary.unsettledCents, group.currency),
            })}
          </p>
        )}

        <label className="flex cursor-pointer items-start gap-3 text-sm font-medium">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-danger"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
          />
          {t("group.deleteDialog.acknowledge")}
        </label>

        {unsettled && (
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t("group.deleteDialog.typeName", { name: group.name })}
            <Input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
        )}

        <div className="flex flex-wrap justify-end gap-3 pt-1">
          <Button ref={keep} type="button" onClick={() => ref.current?.close()}>
            {t("group.deleteDialog.keep")}
          </Button>
          <Button type="submit" intent="destructive" disabled={!canDelete}>
            {t("group.deleteDialog.confirm")}
          </Button>
        </div>
      </Glass>
    </dialog>
  );
}
