import { useNewGroupForm } from "@tsepi/core/react";
import { row, text } from "@tsepi/theme/recipes";
import { Button } from "#shared/components/Button";
import { Chip } from "#shared/components/Chip";
import { Field } from "#shared/components/Field";
import { Glass } from "#shared/components/Glass";
import { Input } from "#shared/components/Input";
import { Select } from "#shared/components/Select";

export function NewGroupForm({
  onCreated,
  onCancel,
}: {
  onCreated: (id: string) => void;
  onCancel?: () => void;
}) {
  const f = useNewGroupForm();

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
      <h1 className={text({ variant: "title" })}>New group</h1>
      <p className={text({ variant: "muted" })}>Name it, add your friends, start splitting.</p>

      <Field label="Group name">
        <Input
          autoFocus
          value={f.fields.name}
          onChange={(e) => f.set.setName(e.target.value)}
          placeholder="Lisbon trip"
        />
      </Field>

      <Field label="People (comma separated)">
        <Input
          value={f.fields.people}
          onChange={(e) => f.set.setPeople(e.target.value)}
          placeholder="Ana, Ben, Cleo"
        />
      </Field>
      {f.fields.names.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className={text({ variant: "label" })}>Which one is you?</span>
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

      <Field label="Currency">
        <Select value={f.fields.currency} onChange={(e) => f.set.setCurrency(e.target.value)}>
          {f.currencyOptions.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
      </Field>

      {f.error && <p className="text-xs text-danger">{f.error}</p>}

      <div className={row()}>
        <Button intent="primary" type="submit" disabled={!f.canSubmit}>
          Create group
        </Button>
        {onCancel && (
          <Button intent="ghost" type="button" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </Glass>
  );
}
