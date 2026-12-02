import { type Language, supportedLanguages, useT } from "@tsepi/i18n";
import { Flag } from "./Flag";

export function LanguageList({
  value,
  onChange,
}: {
  value: Language;
  onChange: (language: Language) => void;
}) {
  const t = useT();
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="sr-only">{t("language.picker")}</legend>
      {supportedLanguages.map((l) => (
        <label
          key={l.code}
          className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] px-3 hover:bg-glass has-checked:bg-nav-active"
        >
          <input
            type="radio"
            name="language"
            value={l.code}
            checked={l.code === value}
            onChange={() => onChange(l.code)}
            className="size-4 accent-primary"
          />
          <Flag language={l.code} size={28} decorative />
          <span lang={l.code} className="text-md font-semibold">
            {l.nativeName}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
