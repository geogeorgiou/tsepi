import { formatCents, summarizeGroup } from "@fairshare/core";
import { useFairshare } from "@fairshare/core/react";
import { brandMark, button, cn, text } from "@fairshare/theme/recipes";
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
  const mark = brandMark();
  const primary = button({ intent: "primary", block: true });

  return (
    <div className="grid min-h-full grid-cols-1 md:grid-cols-[260px_1fr]">
      <aside className="flex flex-col gap-4 border-b border-border bg-surface-alt px-4 py-6 md:border-r md:border-b-0">
        <div className="flex items-center gap-2 text-lg font-bold">
          <span className={cn(mark.root(), mark.label())}>⅓</span> Fairshare
        </div>
        <button className={cn(primary.root(), primary.label())} onClick={() => setCreating(true)}>
          + New group
        </button>
        <nav className="flex flex-col gap-1">
          {state.groups.map((g) => (
            <button
              key={g.id}
              className={cn(
                "flex flex-col rounded-md px-3 py-2 text-left hover:bg-border",
                g.id === selected && !showForm && "bg-surface shadow-sm hover:bg-surface",
              )}
              onClick={() => {
                setSelected(g.id);
                setCreating(false);
              }}
            >
              <span className="font-semibold">{g.name}</span>
              <span className={text({ variant: "caption" })}>
                {g.members.length} people · {formatCents(summarizeGroup(g).totalCents, g.currency)}
              </span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="w-full max-w-[1200px] p-4 md:p-8">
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
