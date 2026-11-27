import { useFairshare, useOverview } from "@fairshare/core/react";
import { balance, balanceTone, brandMark, button, cn, text } from "@fairshare/theme/recipes";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { GroupView } from "./GroupView";
import { NewGroupForm } from "./NewGroupForm";
import { Glass, Money, Orbs } from "./ui";

const STATUS = {
  owed: { label: "You're owed overall", tone: "positive" },
  owes: { label: "You owe overall", tone: "negative" },
  settled: { label: "All settled", tone: "settled" },
} as const;

export function App() {
  const { state, ready } = useFairshare();
  const overview = useOverview();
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
  const status = STATUS[overview.net.status];

  return (
    <>
      <Orbs />
      <div className="grid min-h-full grid-cols-1 gap-4 p-4 md:grid-cols-[260px_1fr] md:gap-6 md:p-6">
        <Glass as="aside" className="gap-4 self-start p-4">
          <div className="flex items-center gap-2 text-lg font-bold">
            <span className={cn(mark.root(), mark.label())}>⅓</span> Fairshare
          </div>

          <div className="flex flex-col gap-1">
            <span className={text({ variant: "label" })}>
              Net across {overview.net.groupCount} group{overview.net.groupCount === 1 ? "" : "s"}
            </span>
            <Money cents={overview.net.cents} signed hero size={40} />
            <span className={balance({ tone: status.tone })}>{status.label}</span>
          </div>

          <button
            className={cn(primary.root(), primary.label(), "gap-2")}
            onClick={() => setCreating(true)}
          >
            <Plus size={18} strokeWidth={2.6} aria-hidden="true" /> New group
          </button>
          <nav className="flex flex-col gap-1">
            {overview.groups.map((g) => (
              <button
                key={g.id}
                className={cn(
                  "flex min-h-11 flex-col rounded-lg px-3 py-2 text-left hover:bg-nav-active",
                  g.id === selected && !showForm && "bg-nav-active",
                )}
                onClick={() => {
                  setSelected(g.id);
                  setCreating(false);
                }}
              >
                <span className="font-semibold">{g.name}</span>
                <span className={text({ variant: "caption" })}>
                  {g.memberCount} people · <Money cents={g.totalCents} currency={g.currency} />
                </span>
                {g.myBalanceCents === null ? (
                  <span className={text({ variant: "caption", class: "text-primary" })}>
                    Pick who you are
                  </span>
                ) : (
                  <span className={balance({ tone: balanceTone(g.myBalanceCents), class: "mt-0" })}>
                    <Money cents={g.myBalanceCents} currency={g.currency} signed />
                  </span>
                )}
              </button>
            ))}
          </nav>
        </Glass>

        <main className="w-full max-w-[1200px]">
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
    </>
  );
}
