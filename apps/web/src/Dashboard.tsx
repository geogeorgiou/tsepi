import type { ActivityItem, MyTransfer, OverviewGroup } from "@fairshare/core";
import { useFairshare, useOverview } from "@fairshare/core/react";
import { swatchAt } from "@fairshare/theme";
import { cn, text } from "@fairshare/theme/recipes";
import { ArrowLeftRight, Plus, UserPlus, X } from "lucide-react";
import { useRef } from "react";
import { href, navigate, type GroupFocus } from "./routes";
import { Avatar, Button, CategoryBar, Glass, Money, PillButton, Tile } from "./ui";

const STATUS = {
  owed: {
    label: "You're owed overall",
    className: "border-positive/30 bg-positive-soft text-positive",
  },
  owes: { label: "You owe overall", className: "border-negative/30 bg-negative/10 text-negative" },
  settled: { label: "All settled", className: "border-glass-border bg-glass text-fg-muted" },
} as const;

const amountTone = (cents: number) =>
  cents > 0 ? "text-positive" : cents < 0 ? "text-negative" : "text-fg-muted";

/** Web home (artboard `WebHome`): net hero, group grid, Recent activity and To settle. */
export function Dashboard() {
  const overview = useOverview({ activityLimit: 5 });
  const picker = useRef<HTMLDialogElement>(null);
  const pickerFocus = useRef<GroupFocus>("add");
  const settleRef = useRef<HTMLHeadingElement>(null);
  const { net, groups, activity, toSettle } = overview;
  const status = STATUS[net.status];
  const unpicked = groups.filter((g) => g.myBalanceCents === null).length;

  /** Add expense goes straight to the only group, or asks which one. */
  const toGroup = (focus: GroupFocus) => {
    if (groups.length === 1) return navigate(href.group(groups[0]!.id, focus));
    pickerFocus.current = focus;
    picker.current?.showModal();
  };

  return (
    <>
      <Glass
        as="section"
        radius="2xl"
        aria-labelledby="net-label"
        className="flex-row flex-wrap items-end justify-between gap-7 p-6 sm:p-8"
      >
        <div className="flex flex-col gap-2.5">
          <span id="net-label" className="text-[15px] font-medium text-fg-muted">
            Net across {net.groupCount} group{net.groupCount === 1 ? "" : "s"}
          </span>
          <Money cents={net.cents} signed hero size="clamp(48px, 14vw, 72px)" />
          <span
            className={cn(
              "mt-1.5 self-start rounded-full border px-3.5 py-1.5 text-sm font-semibold",
              status.className,
            )}
          >
            {status.label}
          </span>
          {unpicked > 0 && (
            <span className={text({ variant: "caption" })}>
              Pick who you are in {unpicked} group{unpicked === 1 ? "" : "s"} to include{" "}
              {unpicked === 1 ? "it" : "them"}.
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <PillButton
            intent="primary"
            icon={Plus}
            label="Add expense"
            onClick={() => toGroup("add")}
          />
          <PillButton
            icon={ArrowLeftRight}
            label="Settle up"
            onClick={() => {
              settleRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              settleRef.current?.focus({ preventScroll: true });
            }}
          />
          <PillButton icon={UserPlus} label="New group" onClick={() => navigate(href.new)} />
        </div>
      </Glass>

      <section aria-labelledby="groups-heading" className="flex flex-col gap-3.5">
        <h2 id="groups-heading" className="text-lg font-bold">
          Groups
        </h2>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-4">
          {groups.map((g) => (
            <li key={g.id} className="flex">
              <GroupCard group={g} />
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] items-start gap-4">
        <Glass as="section" aria-labelledby="activity-heading" className="px-5 py-2">
          <h2 id="activity-heading" className="pt-3.5 pb-1.5 text-lg font-bold">
            Recent activity
          </h2>
          {activity.length === 0 ? (
            <p className={text({ variant: "muted", class: "pb-4" })}>
              Nothing yet. Add an expense to a group to see it here.
            </p>
          ) : (
            <ul>
              {activity.map((a, i) => (
                <ActivityRow key={a.id} item={a} first={i === 0} />
              ))}
            </ul>
          )}
        </Glass>

        <Glass as="section" aria-labelledby="settle-heading" className="gap-3.5 px-5 py-[22px]">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="settle-heading"
              ref={settleRef}
              tabIndex={-1}
              className="scroll-mt-6 text-lg font-bold"
            >
              To settle
            </h2>
            <span className="text-[13px] text-fg-muted">
              {toSettle.length} transfer{toSettle.length === 1 ? "" : "s"}
            </span>
          </div>
          {toSettle.length === 0 ? (
            <p className={text({ variant: "muted" })}>Nothing to settle. You're all square.</p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {toSettle.map((t) => (
                <TransferRow key={`${t.groupId}-${t.fromId}-${t.toId}`} transfer={t} />
              ))}
            </ul>
          )}
        </Glass>
      </div>

      <dialog
        ref={picker}
        aria-labelledby="picker-heading"
        className="m-auto w-[min(400px,calc(100%-32px))] bg-transparent p-0 text-fg backdrop:bg-black/40"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <Glass strong className="gap-2 p-5 no-backdrop:bg-surface">
          <div className="flex items-center justify-between">
            <h2 id="picker-heading" className="text-lg font-bold">
              Which group?
            </h2>
            <button
              type="button"
              aria-label="Close"
              className="flex size-11 items-center justify-center rounded-full hover:bg-glass"
              onClick={() => picker.current?.close()}
            >
              <X size={20} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>
          <ul className="flex flex-col">
            {groups.map((g) => (
              <li key={g.id}>
                <a
                  href={href.group(g.id, pickerFocus.current)}
                  onClick={() => picker.current?.close()}
                  className="flex min-h-11 items-center gap-3 rounded-[14px] px-2 py-2 hover:bg-glass"
                >
                  <Tile size={32} color={swatchAt(g.swatchIndex)}>
                    {g.initials}
                  </Tile>
                  <span className="flex-1 font-semibold">{g.name}</span>
                  <span className="text-[13px] text-fg-muted">{g.memberCount} people</span>
                </a>
              </li>
            ))}
          </ul>
        </Glass>
      </dialog>
    </>
  );
}

function GroupCard({ group: g }: { group: OverviewGroup }) {
  return (
    <a href={href.group(g.id)} className="flex flex-1 rounded-xl">
      <Glass className="flex-1 gap-[18px] p-5 hover:bg-glass-strong">
        <div className="flex items-center justify-between gap-3">
          <Tile color={swatchAt(g.swatchIndex)}>{g.initials}</Tile>
          {g.myBalanceCents === null ? (
            <span className="text-sm font-semibold text-primary">Pick who you are</span>
          ) : (
            <span className={cn("text-md font-bold", amountTone(g.myBalanceCents))}>
              <span className="sr-only">
                {g.myBalanceCents > 0 ? "You get back " : g.myBalanceCents < 0 ? "You owe " : ""}
              </span>
              <Money cents={g.myBalanceCents} currency={g.currency} signed />
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-md font-semibold">{g.name}</span>
          <span className="text-[13px] text-fg-muted">
            {g.memberCount} {g.memberCount === 1 ? "person" : "people"} ·{" "}
            <Money cents={g.totalCents} currency={g.currency} /> spent
          </span>
        </div>
        <CategoryBar
          parts={g.categories.map((c) => ({
            key: c.category,
            cents: c.totalCents,
            color: swatchAt(c.swatchIndex),
          }))}
        />
      </Glass>
    </a>
  );
}

function ActivityRow({ item: a, first }: { item: ActivityItem; first: boolean }) {
  const payer = a.paidByMe ? "You" : a.paidByName;
  const settlement = a.kind === "settlement";
  const signed = settlement && (a.toMe || a.paidByMe);
  return (
    <li className={cn("flex items-center gap-3 py-3.5", !first && "border-t border-glass-divider")}>
      <Avatar name={a.paidByName} size={40} />
      <a
        href={href.group(a.groupId)}
        className="flex min-h-11 min-w-0 flex-1 flex-col justify-center gap-0.5"
      >
        <span className="truncate text-[15px] font-semibold">
          {settlement ? `${payer} paid ${a.toMe ? "you" : (a.toName ?? "?")}` : a.description}
        </span>
        <span className="truncate text-[13px] text-fg-muted">
          {settlement ? "Settlement" : `${payer} paid`} · {a.groupName}
        </span>
      </a>
      <Money
        cents={signed && a.paidByMe ? -a.amountCents : a.amountCents}
        currency={a.currency}
        signed={signed}
        className={cn(
          "text-[15px] font-bold",
          signed && (a.toMe ? "text-positive" : "text-negative"),
        )}
      />
    </li>
  );
}

function TransferRow({ transfer: t }: { transfer: MyTransfer }) {
  const { dispatch } = useFairshare();
  const paysMe = t.direction === "pays-you";
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[18px] bg-glass p-3 reduce-transparency:bg-surface-alt">
      <Avatar name={t.counterpartyName} size={36} />
      <span className="flex min-w-32 flex-1 flex-col">
        <span className="text-[15px] font-semibold">
          {paysMe ? `${t.counterpartyName} pays you` : `You pay ${t.counterpartyName}`}
        </span>
        <span className="truncate text-[13px] text-fg-muted">{t.groupName}</span>
      </span>
      <Money
        cents={t.amountCents}
        currency={t.currency}
        className={cn("text-[15px] font-bold", paysMe ? "text-positive" : "text-negative")}
      />
      <Button
        className="ml-auto rounded-full border-primary/40 bg-glass px-4 text-sm text-primary hover:bg-nav-active"
        aria-label={`Mark as paid: ${paysMe ? `${t.counterpartyName} pays you` : `you pay ${t.counterpartyName}`}, ${t.groupName}`}
        onClick={() =>
          dispatch({
            type: "recordSettlement",
            groupId: t.groupId,
            from: t.fromId,
            to: t.toId,
            amountCents: t.amountCents,
          })
        }
      >
        Mark as paid
      </Button>
    </li>
  );
}
