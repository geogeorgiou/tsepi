import type { Group } from "@fairshare/core";
import { useExpenseForm } from "@fairshare/core/react";
import { row, text } from "@fairshare/theme/recipes";
import { Text, View } from "react-native";
import { Button } from "#shared/components/Button";
import { Chip } from "#shared/components/Chip";
import { Dropdown } from "#shared/components/Dropdown";
import { Field } from "#shared/components/Field";
import { Input } from "#shared/components/Input";
import { Money } from "#shared/components/Money";

export function AddExpense({ group, onAdded }: { group: Group; onAdded: () => void }) {
  // Same hook the web form uses — only the rendering differs.
  const f = useExpenseForm(group);
  const memberIds = group.members.map((m) => m.id);

  return (
    <View className="gap-3">
      <Field label="What for?">
        <Input
          value={f.fields.description}
          onChangeText={f.set.setDescription}
          placeholder="Dinner at Ramiro"
        />
      </Field>
      <Field label={`Amount (${group.currency})`}>
        <Input
          value={f.fields.amount}
          onChangeText={f.set.setAmount}
          placeholder="0.00"
          keyboardType="decimal-pad"
        />
      </Field>
      {memberIds.length > 0 && (
        <Field label="Paid by">
          <Dropdown
            value={f.fields.paidBy}
            options={memberIds}
            onChange={f.set.setPaidBy}
            labelFor={(id) => {
              const name = group.members.find((m) => m.id === id)?.name ?? "?";
              return id === group.meId ? `${name} (you)` : name;
            }}
          />
        </Field>
      )}
      {group.trackCategories && (
        <Field label="Category">
          <Dropdown
            value={f.fields.category}
            options={f.categoryOptions}
            onChange={f.set.setCategory}
          />
        </Field>
      )}
      {group.trackCategories && f.showCustomCategory && (
        <Field label="Custom category">
          <Input
            value={f.fields.customCategory}
            onChangeText={f.set.setCustomCategory}
            placeholder="e.g. Transport"
          />
        </Field>
      )}
      <Field label="Split equally between">
        <View className={row({ wrap: true })}>
          {group.members.map((m) => (
            <Chip
              key={m.id}
              label={m.id === group.meId ? "You" : m.name}
              selected={f.fields.splitAmong.includes(m.id)}
              onPress={() => f.set.toggleSplitMember(m.id)}
            />
          ))}
        </View>
      </Field>
      <Text className={f.error ? "text-xs text-danger" : text({ variant: "caption" })}>
        {f.error ??
          (f.perPersonCents ? (
            <>
              ≈ <Money cents={f.perPersonCents} currency={group.currency} /> each
            </>
          ) : (
            " "
          ))}
      </Text>
      <Button
        title="Add expense"
        intent="primary"
        disabled={!f.canSubmit}
        onPress={() => {
          if (f.submit()) onAdded();
        }}
      />
    </View>
  );
}
