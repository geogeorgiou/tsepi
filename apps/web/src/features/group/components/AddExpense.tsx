import type { Group } from "@fairshare/core";
import { useExpenseForm } from "@fairshare/core/react";
import { row, text } from "@fairshare/theme/recipes";
import { Button } from "../../shared/components/Button";
import { Chip } from "../../shared/components/Chip";
import { Field } from "../../shared/components/Field";
import { Glass } from "../../shared/components/Glass";
import { Input } from "../../shared/components/Input";
import { Money } from "../../shared/components/Money";
import { Select } from "../../shared/components/Select";
import { ADD_ID } from "../utils/reveal";

export function AddExpense({ group }: { group: Group }) {
  const f = useExpenseForm(group);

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
        Add expense
      </h2>
      <div className="grid gap-3 @min-[560px]:grid-cols-2 @min-[960px]:grid-cols-1">
        <Field label="What for?">
          <Input
            value={f.fields.description}
            onChange={(e) => f.set.setDescription(e.target.value)}
            placeholder="Dinner at Ramiro"
          />
        </Field>
        <Field label={`Amount (${group.currency})`}>
          <Input
            inputMode="decimal"
            value={f.fields.amount}
            onChange={(e) => f.set.setAmount(e.target.value)}
            placeholder="0.00"
          />
        </Field>
        <Field label="Paid by">
          <Select value={f.fields.paidBy} onChange={(e) => f.set.setPaidBy(e.target.value)}>
            {group.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id === group.meId ? `${m.name} (you)` : m.name}
              </option>
            ))}
          </Select>
        </Field>
        {group.trackCategories && (
          <Field label="Category">
            <Select value={f.fields.category} onChange={(e) => f.set.setCategory(e.target.value)}>
              {f.categoryOptions.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
        )}
        {group.trackCategories && f.showCustomCategory && (
          <Field label="Custom category">
            <Input
              value={f.fields.customCategory}
              onChange={(e) => f.set.setCustomCategory(e.target.value)}
              placeholder="e.g. Transport"
            />
          </Field>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <span className={text({ variant: "label" })}>Split equally between</span>
        <div className={row({ wrap: true })}>
          {group.members.map((m) => (
            <Chip
              key={m.id}
              label={m.id === group.meId ? "You" : m.name}
              selected={f.fields.splitAmong.includes(m.id)}
              onClick={() => f.set.toggleSplitMember(m.id)}
            />
          ))}
        </div>
      </div>

      <div className={row({ between: true, wrap: true })}>
        <span className={f.error ? "text-xs text-danger" : text({ variant: "caption" })}>
          {f.error ??
            (f.perPersonCents ? (
              <>
                ≈ <Money cents={f.perPersonCents} currency={group.currency} /> each
              </>
            ) : (
              " "
            ))}
        </span>
        <Button intent="primary" type="submit" disabled={!f.canSubmit} className="rounded-full">
          Add expense
        </Button>
      </div>
    </Glass>
  );
}
