import { useT } from "@tsepi/i18n";
import { text } from "@tsepi/theme/recipes";
import { CloudOff, Info, X } from "lucide-react";
import { useRef } from "react";
import { Glass } from "#shared/components/Glass";

const OFFLINE_BODY = ["deviceOnly", "clearing", "syncLater"] as const;

export function OfflineBadge() {
  const dialog = useRef<HTMLDialogElement>(null);
  const t = useT();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t("offlineMode.infoLabel")}
        onClick={() => dialog.current?.showModal()}
        className="flex min-h-11 items-center gap-1.5 rounded-full border border-glass-border bg-glass px-3.5 text-sm font-semibold text-fg-muted hover:text-fg"
      >
        <CloudOff size={16} strokeWidth={2.4} aria-hidden="true" />
        {t("offlineMode.label")}
        <Info size={16} strokeWidth={2.4} aria-hidden="true" />
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="offline-heading"
        className="m-auto w-[min(400px,calc(100%-32px))] bg-transparent p-0 text-fg backdrop:bg-scrim"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <Glass strong className="gap-3 p-5 no-backdrop:bg-surface">
          <div className="flex items-center justify-between gap-3">
            <h2 id="offline-heading" className="flex items-center gap-2 text-lg font-bold">
              <CloudOff size={20} strokeWidth={2.4} aria-hidden="true" />
              {t("offlineMode.title")}
            </h2>
            <button
              type="button"
              aria-label={t("common.close")}
              className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-glass"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>
          {OFFLINE_BODY.map((key) => (
            <p key={key} className={text({ variant: "muted" })}>
              {t(`offlineMode.body.${key}`)}
            </p>
          ))}
        </Glass>
      </dialog>
    </>
  );
}
