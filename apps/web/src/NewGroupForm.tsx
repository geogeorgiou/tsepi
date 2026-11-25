import { CURRENCIES } from "@fairshare/core";
import { useFairshare } from "@fairshare/core/react";
import { useState } from "react";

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
      className="card narrow"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onCreated(createGroup(name, names, currency));
      }}
    >
      <h1 className="title">New group</h1>
      <p className="muted">Name it, add your friends, start splitting.</p>

      <label className="field">
        <span>Group name</span>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Lisbon trip"
        />
      </label>

      <label className="field">
        <span>People (comma separated)</span>
        <input
          value={people}
          onChange={(e) => setPeople(e.target.value)}
          placeholder="Ana, Ben, Cleo"
        />
      </label>
      {names.length > 0 && (
        <div className="chips">
          {names.map((n, i) => (
            <span key={i} className="chip">
              {n}
            </span>
          ))}
        </div>
      )}

      <label className="field">
        <span>Currency</span>
        <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
          {CURRENCIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>

      <div className="row">
        <button className="btn btn-primary" type="submit" disabled={!name.trim()}>
          Create group
        </button>
        {onCancel && (
          <button className="btn btn-ghost" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
