import { CURRENCIES } from "@fairshare/core";
import { useFairshare } from "@fairshare/core/react";
import { row, text } from "@fairshare/theme/recipes";
import { useState } from "react";
import { Button } from "../../shared/components/Button";
import { Chip } from "../../shared/components/Chip";
import { Field } from "../../shared/components/Field";
import { Glass } from "../../shared/components/Glass";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";

export function NewGroupForm({
  onCreated,
  onCancel,
}: {
  onCreated: (id: string) => void;
  onCancel?: () => void;
}) {
  const { createGroup } = useFairshare();
  const [name, setName] = useState("");
  const [people, setPeople] = useState("");
  const [currency, setCurrency] = useState<string>("EUR");
  const [me, setMe] = useState(0);

  const names = people
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <Glass
      as="form"
      className="max-w-[460px] gap-3 p-4 md:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onCreated(
          createGroup(
            name,
            names,
            currency,
            names.length ? Math.min(me, names.length - 1) : undefined,
          ),
        );
      }}
    >
      <h1 className={text({ variant: "title" })}>New group</h1>
      <p className={text({ variant: "muted" })}>Name it, add your friends, start splitting.</p>

      <Field label="Group name">
        <Input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Lisbon trip"
        />
      </Field>

      <Field label="People (comma separated)">
        <Input
          value={people}
          onChange={(e) => setPeople(e.target.value)}
          placeholder="Ana, Ben, Cleo"
        />
      </Field>
      {names.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className={text({ variant: "label" })}>Which one is you?</span>
          <div className={row({ wrap: true })}>
            {names.map((n, i) => (
              <Chip
                key={i}
                label={n}
                selected={i === Math.min(me, names.length - 1)}
                onClick={() => setMe(i)}
              />
            ))}
          </div>
        </div>
      )}

      <Field label="Currency">
        <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
          {CURRENCIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
      </Field>

      <div className={row()}>
        <Button intent="primary" type="submit" disabled={!name.trim()}>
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
