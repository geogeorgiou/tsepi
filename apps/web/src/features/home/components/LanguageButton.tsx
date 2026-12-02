import { useTsepiActions } from "@tsepi/core/react";
import { languageOption, useLanguage, useT } from "@tsepi/i18n";
import { ChevronDown, Globe, X } from "lucide-react";
import { useRef } from "react";
import { Glass } from "#shared/components/Glass";
import { LanguageList } from "#shared/components/LanguageList";

export function LanguageButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const t = useT();
  const language = useLanguage();
  const { setLanguage } = useTsepiActions();
  const option = languageOption(language);
  const open = () => dialog.current?.showModal();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        title={t("language.picker")}
        onClick={open}
        className="hidden min-h-11 shrink-0 items-center gap-2 rounded-full border border-glass-border bg-glass pr-3 pl-3.5 text-sm font-semibold text-fg hover:bg-glass-strong reduce-transparency:border-border reduce-transparency:bg-surface-alt @min-[34rem]:flex"
      >
        <Globe size={18} aria-hidden="true" />
        {option.nativeName}
        <ChevronDown size={16} className="text-fg-muted" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t("language.current", { name: option.nativeName })}
        onClick={open}
        className="flex h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-glass-border bg-glass px-2 text-sm font-bold tracking-[0.04em] text-fg hover:bg-glass-strong reduce-transparency:border-border reduce-transparency:bg-surface-alt @min-[34rem]:hidden"
      >
        {option.shortName}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="language-picker-heading"
        className="m-auto w-[min(360px,calc(100%-32px))] bg-transparent p-0 text-fg backdrop:bg-scrim"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <Glass strong className="gap-2 p-5 no-backdrop:bg-surface">
          <div className="flex items-center justify-between gap-3">
            <h2 id="language-picker-heading" className="text-lg font-bold">
              {t("language.picker")}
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
          <LanguageList
            value={language}
            onChange={(next) => {
              setLanguage(next);
              dialog.current?.close();
            }}
          />
        </Glass>
      </dialog>
    </>
  );
}
