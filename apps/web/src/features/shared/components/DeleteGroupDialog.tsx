import { deletionStats, formatMoney, groupDeletionSummary, groupTile } from "@tsepi/core";
import { useTsepi, useTsepiActions } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { swatchAt } from "@tsepi/theme";
import { cn, text } from "@tsepi/theme/recipes";
import { Check, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "./Button";
import { Glass } from "./Glass";
import { Input } from "./Input";
import { Tile } from "./Tile";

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
  const tile = groupTile(group);
  const stats = deletionStats(summary);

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
        className="gap-5 p-6 no-backdrop:bg-surface"
        onSubmit={(e) => {
          e.preventDefault();
          if (!canDelete) return;
          ref.current?.close();
          deleteGroup(group.id);
          onDeleted?.();
        }}
      >
        <div className="flex flex-col items-center gap-2.5">
          <h2
            id={`${id}-title`}
            className={text({ variant: "h2", class: "text-xl font-extrabold tracking-tight" })}
          >
            {t("group.deleteDialog.heading")}
          </h2>
          <span className="flex max-w-full items-center gap-2 rounded-full border border-glass-border bg-glass py-1.5 pr-3 pl-1.5">
            <Tile size={26} color={swatchAt(tile.swatchIndex)} className="rounded-md text-[10px]">
              {tile.initials}
            </Tile>
            <span className="truncate text-md font-semibold">{group.name}</span>
          </span>
        </div>
        <div id={`${id}-body`} className="flex flex-col gap-3">
          <div
            className={cn(
              "grid divide-x divide-glass-divider rounded-lg border border-glass-divider bg-glass",
              stats.length === 3 ? "grid-cols-3" : "grid-cols-2",
            )}
          >
            {stats.map((s) => (
              <p key={s.kind} className="flex flex-col items-center py-3">
                <span className="text-xl font-extrabold">{s.count}</span>{" "}
                <span className="text-sm text-fg-muted">
                  {t(`group.deleteDialog.stat.${s.kind}`, { count: s.count })}
                </span>
              </p>
            ))}
          </div>
          <p className={text({ variant: "muted", class: "text-center" })}>
            {t("group.deleteDialog.note")}
          </p>
        </div>

        {unsettled && (
          <p
            role="alert"
            className="rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-danger"
          >
            {t("group.deleteDialog.unsettled", {
              amount: formatMoney(summary.unsettledCents, group.currency),
            })}
          </p>
        )}

        <label
          className={cn(
            "flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border px-4 py-3.5 text-md font-medium text-fg outline-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2",
            acknowledged ? "border-danger-border bg-danger-soft" : "border-glass-border bg-glass",
          )}
        >
          <input
            type="checkbox"
            className="sr-only"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
          />
          <span
            aria-hidden="true"
            className={cn(
              "flex size-6 shrink-0 items-center justify-center rounded-[7px] border-2",
              acknowledged ? "border-danger bg-danger text-on-danger" : "border-fg-muted",
            )}
          >
            {acknowledged && <Check size={16} strokeWidth={3.2} />}
          </span>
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

        <div className="flex flex-col gap-1.5">
          <Button
            type="submit"
            intent="destructive"
            block
            icon={Trash2}
            disabled={!canDelete}
            className="min-h-13.5 rounded-lg text-[17px] font-bold"
          >
            {t("group.deleteDialog.confirm")}
          </Button>
          <Button
            ref={keep}
            type="button"
            intent="ghost"
            block
            className="min-h-12"
            onClick={() => ref.current?.close()}
          >
            {t("group.deleteDialog.keep")}
          </Button>
        </div>
      </Glass>
    </dialog>
  );
}
