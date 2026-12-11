import { useLanguage, useT } from "@tsepi/i18n";
import { text } from "@tsepi/theme/recipes";
import { Info, X } from "lucide-react";
import { useRef } from "react";
import { Glass } from "#shared/components/Glass";
import { privacyHref } from "#shared/utils/routes";

const BODY = ["deviceOnly", "clearing"] as const;

export function DeviceStorageButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const t = useT();
  const language = useLanguage();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="hidden min-h-11 shrink-0 items-center gap-2 rounded-full border border-glass-border bg-glass px-4 text-sm font-semibold text-fg hover:bg-glass-strong reduce-transparency:border-border reduce-transparency:bg-surface-alt @min-[34rem]:flex"
      >
        <Info size={18} strokeWidth={2.4} aria-hidden="true" />
        {t("deviceStorage.badge")}
      </button>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t("deviceStorage.infoLabel")}
        onClick={() => dialog.current?.showModal()}
        className="flex size-11 shrink-0 items-center justify-center rounded-full border border-glass-border bg-glass text-fg hover:bg-glass-strong reduce-transparency:border-border reduce-transparency:bg-surface-alt @min-[34rem]:hidden"
      >
        <Info size={20} strokeWidth={2.4} aria-hidden="true" />
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="device-storage-heading"
        className="m-auto w-[min(400px,calc(100%-32px))] bg-transparent p-0 text-fg backdrop:bg-scrim"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <Glass strong className="gap-3 p-5 no-backdrop:bg-surface">
          <div className="flex items-center justify-between gap-3">
            <h2 id="device-storage-heading" className="flex items-center gap-2 text-lg font-bold">
              <Info size={20} strokeWidth={2.4} aria-hidden="true" />
              {t("deviceStorage.title")}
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
          {BODY.map((key) => (
            <p key={key} className={text({ variant: "muted" })}>
              {t(`deviceStorage.body.${key}`)}
            </p>
          ))}
          <a href={privacyHref(language)} className={text({ variant: "link", class: "text-sm" })}>
            {t("privacy.link")}
          </a>
        </Glass>
      </dialog>
    </>
  );
}
