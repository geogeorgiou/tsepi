import type { Group } from "@tsepi/core";
import { useExpenseForm } from "@tsepi/core/react";
import { Trans, useCategoryId, useCategoryLabel, useT } from "@tsepi/i18n";
import { row, text } from "@tsepi/theme/recipes";
import { Text, View } from "react-native";
import { Button } from "#shared/components/Button";
import { Chip } from "#shared/components/Chip";
import { Dropdown } from "#shared/components/Dropdown";
import { Field } from "#shared/components/Field";
import { Input } from "#shared/components/Input";
import { Money } from "#shared/components/Money";
import { useFormErrorText } from "#shared/hooks/useFormErrorText";

export function AddExpenseForm({ group, onAdded }: { group: Group; onAdded: () => void }) {
  const t = useT();
  const f = useExpenseForm(group, { categoryId: useCategoryId() });
  const categoryLabel = useCategoryLabel();
  const error = useFormErrorText()(f.error);
  const memberIds = group.members.map((m) => m.id);

  return (
    <View className="gap-3">
      <Field label={t("expense.form.description")}>
        <Input
          value={f.fields.description}
          onChangeText={f.set.setDescription}
          placeholder={t("expense.form.descriptionPlaceholder")}
        />
      </Field>
      <Field label={t("expense.form.amount", { currency: group.currency })}>
        <Input
          value={f.fields.amount}
          onChangeText={f.set.setAmount}
          placeholder="0.00"
          keyboardType="decimal-pad"
        />
      </Field>
      {memberIds.length > 0 && (
        <Field label={t("expense.form.paidBy")}>
          <Dropdown
            value={f.fields.paidBy}
            options={memberIds}
            onChange={f.set.setPaidBy}
            labelFor={(id) => {
              const name = group.members.find((m) => m.id === id)?.name ?? "?";
              return id === group.meId ? t("expense.form.payerYou", { name }) : name;
            }}
          />
        </Field>
      )}
      {group.trackCategories && (
        <Field label={t("expense.form.category")}>
          <Dropdown
            value={f.fields.category}
            options={f.categoryOptions}
            labelFor={categoryLabel}
            onChange={f.set.setCategory}
          />
        </Field>
      )}
      {group.trackCategories && f.showCustomCategory && (
        <Field label={t("expense.form.customCategory")}>
          <Input
            value={f.fields.customCategory}
            onChangeText={f.set.setCustomCategory}
            placeholder={t("expense.form.customCategoryPlaceholder")}
          />
        </Field>
      )}
      <Field label={t("expense.form.splitBetween")}>
        <View className={row({ wrap: true })}>
          {group.members.map((m) => (
            <Chip
              key={m.id}
              label={m.id === group.meId ? t("common.you") : m.name}
              selected={f.fields.splitAmong.includes(m.id)}
              onPress={() => f.set.toggleSplitMember(m.id)}
            />
          ))}
        </View>
      </Field>
      <Text className={error ? "text-xs text-danger" : text({ variant: "caption" })}>
        {error ??
          (f.perPersonCents ? (
            <Trans
              i18nKey="expense.form.perPerson"
              components={{ amount: <Money cents={f.perPersonCents} currency={group.currency} /> }}
            />
          ) : (
            " "
          ))}
      </Text>
      <Button
        title={t("expense.form.submit")}
        intent="primary"
        disabled={!f.canSubmit}
        onPress={() => {
          if (f.submit()) onAdded();
        }}
      />
    </View>
  );
}
