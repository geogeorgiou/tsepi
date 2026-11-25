import { CURRENCIES } from "@fairshare/core";
import { useFairshare } from "@fairshare/core/react";
import { card, row, text } from "@fairshare/theme/recipes";
import { useState } from "react";
import { Button, Chip, Field, Input, Select } from "./ui";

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

  const names = people
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <form
      className={card({ class: "max-w-[460px] md:p-6" })}
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onCreated(createGroup(name, names, currency));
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
        <div className={row({ wrap: true })}>
          {names.map((n, i) => (
            <Chip key={i} label={n} />
          ))}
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
    </form>
  );
}
