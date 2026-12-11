import { privacyPolicy } from "@tsepi/core";
import { Trans, supportedLanguages, useLanguage, useT } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { type ReactNode, useEffect } from "react";
import { Glass } from "#shared/components/Glass";
import { Mark } from "#shared/components/Mark";

const { developer, contactEmail, lastUpdated, authorityUrl, sections } = privacyPolicy;

export function PrivacyPage() {
  const t = useT();
  const language = useLanguage();
  const title = t("privacy.title");
  const date = new Intl.DateTimeFormat(language, { dateStyle: "long" }).format(
    new Date(`${lastUpdated}T00:00:00`),
  );

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${title} · Tsepi`;
  }, [language, title]);

  return (
    <div className="mx-auto flex max-w-[760px] flex-col gap-6 p-4 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <a href="/" className="flex items-center gap-2.5" aria-label={t("privacy.openApp")}>
          <Mark size={36} radius={24} />
          <span className="text-lg font-bold tracking-tight">Tsepi</span>
        </a>
        <nav aria-label={t("language.picker")} className="flex gap-1">
          {supportedLanguages.map((l) => (
            <a
              key={l.code}
              href={`?lang=${l.code}`}
              lang={l.code}
              aria-current={l.code === language ? "true" : undefined}
              className={cn(
                "flex min-h-11 items-center rounded-full px-4 text-sm font-semibold",
                l.code === language ? "bg-glass-strong" : "text-fg-muted hover:bg-glass",
              )}
            >
              {l.nativeName}
            </a>
          ))}
        </nav>
      </header>

      <Glass as="section" aria-labelledby="privacy-heading" className="gap-5 p-6 lg:p-8">
        <div className="flex flex-col gap-1">
          <h1 id="privacy-heading" className={text({ variant: "title" })}>
            {title}
          </h1>
          <p className={text({ variant: "caption" })}>{t("privacy.lastUpdated", { date })}</p>
        </div>
        <p className={text()}>{t("privacy.intro", { developer })}</p>
        {sections.map((key) => (
          <Section key={key} title={t(`privacy.sections.${key}.title`)}>
            <Trans
              i18nKey={`privacy.sections.${key}.body`}
              components={{ dpa: <a href={authorityUrl} className={text({ variant: "link" })} /> }}
            />
          </Section>
        ))}
        <Section title={t("privacy.sections.contact.title")}>
          {t("privacy.sections.contact.body")}{" "}
          <a href={`mailto:${contactEmail}`} className={text({ variant: "link" })}>
            {contactEmail}
          </a>
          .
        </Section>
      </Glass>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h2 className={text({ variant: "h2" })}>{title}</h2>
      <p className={text({ variant: "muted", class: "text-md" })}>{children}</p>
    </div>
  );
}
