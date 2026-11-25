import { formatCents, summarizeGroup } from "@fairshare/core";
import { useFairshare } from "@fairshare/core/react";
import { useEffect, useState } from "react";
import { GroupView } from "./GroupView";
import { NewGroupForm } from "./NewGroupForm";

export function App() {
  const { state, ready } = useFairshare();
  const [selected, setSelected] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Default to the first group once data has loaded / after deletes.
  useEffect(() => {
    if (!ready) return;
    if (!selected || !state.groups.some((g) => g.id === selected)) {
      setSelected(state.groups[0]?.id ?? null);
    }
  }, [ready, selected, state.groups]);

  if (!ready) return null;
  const showForm = creating || state.groups.length === 0;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">⅓</span> Fairshare
        </div>
        <button className="btn btn-primary btn-block" onClick={() => setCreating(true)}>
          + New group
        </button>
        <nav className="group-list">
          {state.groups.map((g) => (
            <button
              key={g.id}
              className={"group-item" + (g.id === selected && !showForm ? " active" : "")}
              onClick={() => {
                setSelected(g.id);
                setCreating(false);
              }}
            >
              <span className="group-item-name">{g.name}</span>
              <span className="group-item-meta">
                {g.members.length} people · {formatCents(summarizeGroup(g).totalCents, g.currency)}
              </span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="main">
        {showForm ? (
          <NewGroupForm
            onCreated={(id) => {
              setSelected(id);
              setCreating(false);
            }}
            onCancel={state.groups.length ? () => setCreating(false) : undefined}
          />
        ) : selected ? (
          <GroupView groupId={selected} />
        ) : null}
      </main>
    </div>
  );
}
