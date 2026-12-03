import { type Group } from "@tsepi/core";
import { useExpenseForm } from "@tsepi/core/react";
import { Trans, useCategoryId, useCategoryLabel, useT } from "@tsepi/i18n";
import { row, text } from "@tsepi/theme/recipes";
import { Button } from "#shared/components/Button";
import { Chip } from "#shared/components/Chip";
import { Field } from "#shared/components/Field";
import { Glass } from "#shared/components/Glass";
import { Input } from "#shared/components/Input";
import { Money } from "#shared/components/Money";
import { Select } from "#shared/components/Select";
import { useFormErrorText } from "#shared/hooks/useFormErrorText";
import { ADD_ID } from "../utils/reveal";

export function AddExpenseForm({ group }: { group: Group }) {
  const t = useT();
  const f = useExpenseForm(group, { categoryId: useCategoryId() });
  const categoryLabel = useCategoryLabel();
  const error = useFormErrorText()(f.error);

  return (
    <Glass
      as="form"
      id={ADD_ID}
      aria-labelledby={`${ADD_ID}-heading`}
      className="scroll-mt-6 gap-3 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        f.submit();
      }}
    >
      <h2 id={`${ADD_ID}-heading`} className="text-md font-bold">
        {t("expense.form.title")}
      </h2>
      <div className="grid gap-3 @min-[560px]:grid-cols-2 @min-[960px]:grid-cols-1">
        <Field label={t("expense.form.description")}>
          <Input
            value={f.fields.description}
            onChange={(e) => f.set.setDescription(e.target.value)}
            placeholder={t("expense.form.descriptionPlaceholder")}
          />
        </Field>
        <Field label={t("expense.form.amount", { currency: group.currency })}>
          <Input
            inputMode="decimal"
            value={f.fields.amount}
            onChange={(e) => f.set.setAmount(e.target.value)}
            placeholder="0.00"
          />
        </Field>
        <Field label={t("expense.form.paidBy")}>
          <Select value={f.fields.paidBy} onChange={(e) => f.set.setPaidBy(e.target.value)}>
            {group.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id === group.meId ? t("expense.form.payerYou", { name: m.name }) : m.name}
              </option>
            ))}
          </Select>
        </Field>
        {group.trackCategories && (
          <Field label={t("expense.form.category")}>
            <Select value={f.fields.category} onChange={(e) => f.set.setCategory(e.target.value)}>
              {f.categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(c)}
                </option>
              ))}
            </Select>
          </Field>
        )}
        {group.trackCategories && f.showCustomCategory && (
          <Field label={t("expense.form.customCategory")}>
            <Input
              value={f.fields.customCategory}
              onChange={(e) => f.set.setCustomCategory(e.target.value)}
              placeholder={t("expense.form.customCategoryPlaceholder")}
            />
          </Field>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <span className={text({ variant: "label" })}>{t("expense.form.splitBetween")}</span>
        <div className={row({ wrap: true })}>
          {group.members.map((m) => (
            <Chip
              key={m.id}
              label={m.id === group.meId ? t("common.you") : m.name}
              selected={f.fields.splitAmong.includes(m.id)}
              onClick={() => f.set.toggleSplitMember(m.id)}
            />
          ))}
        </div>
      </div>

      <div className={row({ between: true, wrap: true })}>
        <span className={error ? "text-xs text-danger" : text({ variant: "caption" })}>
          {error ??
            (f.perPersonCents ? (
              <Trans
                i18nKey="expense.form.perPerson"
                components={{
                  amount: <Money cents={f.perPersonCents} currency={group.currency} />,
                }}
              />
            ) : (
              " "
            ))}
        </span>
        <Button intent="primary" type="submit" disabled={!f.canSubmit} className="rounded-full">
          {t("expense.form.submit")}
        </Button>
      </div>
    </Glass>
  );
}
