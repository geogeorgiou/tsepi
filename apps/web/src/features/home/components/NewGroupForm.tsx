import { useNewGroupForm } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { row, text } from "@tsepi/theme/recipes";
import { Button } from "#shared/components/Button";
import { Chip } from "#shared/components/Chip";
import { Field } from "#shared/components/Field";
import { Glass } from "#shared/components/Glass";
import { Input } from "#shared/components/Input";
import { useFormErrorText } from "#shared/hooks/useFormErrorText";
import { Select } from "#shared/components/Select";

export function NewGroupForm({
  onCreated,
  onCancel,
}: {
  onCreated: (id: string) => void;
  onCancel?: () => void;
}) {
  const t = useT();
  const f = useNewGroupForm();
  const error = useFormErrorText()(f.error);

  return (
    <Glass
      as="form"
      className="max-w-[460px] gap-3 p-4 md:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        const id = f.submit();
        if (id) onCreated(id);
      }}
    >
      <h1 className={text({ variant: "title" })}>{t("newGroup.title")}</h1>
      <p className={text({ variant: "muted" })}>{t("newGroup.intro")}</p>

      <Field label={t("newGroup.name")}>
        <Input
          autoFocus
          value={f.fields.name}
          onChange={(e) => f.set.setName(e.target.value)}
          placeholder={t("newGroup.namePlaceholder")}
        />
      </Field>

      <Field label={t("newGroup.people")}>
        <Input
          value={f.fields.people}
          onChange={(e) => f.set.setPeople(e.target.value)}
          placeholder={t("newGroup.peoplePlaceholder")}
        />
      </Field>
      {f.fields.names.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className={text({ variant: "label" })}>{t("newGroup.whichIsYou")}</span>
          <div className={row({ wrap: true })}>
            {f.fields.names.map((n, i) => (
              <Chip
                key={i}
                label={n}
                selected={i === f.fields.meIndex}
                onClick={() => f.set.setMeIndex(i)}
              />
            ))}
          </div>
        </div>
      )}

      <Field label={t("newGroup.currency")}>
        <Select value={f.fields.currency} onChange={(e) => f.set.setCurrency(e.target.value)}>
          {f.currencyOptions.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
      </Field>

      {error && <p className="text-xs text-danger">{error}</p>}

      <div className={row()}>
        <Button intent="primary" type="submit" disabled={!f.canSubmit}>
          {t("newGroup.submit")}
        </Button>
        {onCancel && (
          <Button intent="ghost" type="button" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
        )}
      </div>
    </Glass>
  );
}
