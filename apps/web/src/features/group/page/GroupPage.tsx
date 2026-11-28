import { balanceWord, categorySwatchIndex, type Id } from "@fairshare/core";
import { useFairshare, useGroup } from "@fairshare/core/react";
import { swatchAt } from "@fairshare/theme";
import { cn, row, text } from "@fairshare/theme/recipes";
import { ArrowLeftRight, ChevronLeft, Plus } from "lucide-react";
import { useEffect } from "react";
import { Avatar } from "../../shared/components/Avatar";
import { Button } from "../../shared/components/Button";
import { CategoryBar } from "../../shared/components/CategoryBar";
import { Chip } from "../../shared/components/Chip";
import { Glass } from "../../shared/components/Glass";
import { Money } from "../../shared/components/Money";
import { PillButton } from "../../shared/components/PillButton";
import { href, type GroupFocus } from "../../shared/utils/routes";
import { AddExpense } from "../components/AddExpense";
import { Card } from "../components/Card";
import { ExpenseRow } from "../components/ExpenseRow";
import { OptionsMenu } from "../components/OptionsMenu";
import { People } from "../components/People";
import { ADD_ID, reveal, SETTLE_ID } from "../utils/reveal";

const pill = "rounded-full px-3 py-1.5 text-sm";

const tone = (cents: number) =>
  cents > 0 ? "text-positive" : cents < 0 ? "text-negative" : "text-fg-muted";

export interface GroupPageProps {
  groupId: string;
  focus?: GroupFocus;
}

/**
 * Group page (artboard `Group`, web layout): a centred 720px column, or two columns once the
 * main area is wide enough. `focus` scrolls to the add form or Settle up on arrival.
 */
export function GroupPage({ groupId, focus }: GroupPageProps) {
  const { dispatch } = useFairshare();
  const { group, summary } = useGroup(groupId);

  useEffect(() => {
    if (focus) reveal(focus === "add" ? ADD_ID : SETTLE_ID);
  }, [focus]);

  if (!group || !summary) return null;

  const cur = group.currency;
  const nameOf = (id: Id) => group.members.find((m) => m.id === id)?.name ?? "?";
  /** "You" for me, the name for anyone else. Lower-case when it isn't the subject. */
  const who = (id: Id, subject = true) =>
    id === group.meId ? (subject ? "You" : "you") : nameOf(id);
  const mine = summary.members.find((m) => m.member.id === group.meId);
  const setMe = (memberId: Id) => dispatch({ type: "setMe", groupId, memberId });
  const spending = group.expenses.filter((e) => e.kind !== "settlement").length;
  const categorySwatch = (c: string) => swatchAt(categorySwatchIndex(group, c));
  const showCategories = group.trackCategories && summary.byCategory.length > 0;

  return (
    <div className="mx-auto grid w-full max-w-[720px] items-start gap-4 @min-[960px]:max-w-none @min-[960px]:grid-cols-[minmax(0,1fr)_minmax(320px,380px)] @min-[960px]:gap-6">
      <div className="flex min-w-0 flex-col gap-4">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <a href={href.home} aria-label="Back to home" className="shrink-0 rounded-full">
            <Glass radius="full" className="size-11 items-center justify-center">
              <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
            </Glass>
          </a>
          <div className="flex" aria-label={`${group.members.length} people`} role="img">
            {group.members.slice(0, 5).map((m, i) => (
              <Avatar
                key={m.id}
                name={m.name}
                size={32}
                className={cn("border-2 border-canvas", i > 0 && "-ml-2.5")}
              />
            ))}
            {group.members.length > 5 && (
              <span className="-ml-2.5 flex size-8 items-center justify-center rounded-full border-2 border-canvas bg-surface-alt text-xs font-bold text-fg">
                +{group.members.length - 5}
              </span>
            )}
          </div>
          <OptionsMenu group={group} />
        </div>

        {/* Hero */}
        <div className="flex flex-col gap-1 px-1 pt-2 pb-1">
          <h1 className="text-sm font-medium text-fg-muted">
            {group.name} · {spending} expense{spending === 1 ? "" : "s"}
          </h1>
          <Money cents={summary.totalCents} currency={cur} hero size="clamp(44px, 11vw, 56px)" />
          {mine && (
            <div className={row({ wrap: true, class: "mt-2.5" })}>
              {mine.balanceCents === 0 ? (
                <span
                  className={cn(
                    pill,
                    "border border-glass-border bg-glass font-bold text-fg-muted",
                  )}
                >
                  You're all settled
                </span>
              ) : mine.balanceCents > 0 ? (
                <span className={cn(pill, "bg-positive-soft font-bold text-positive")}>
                  You get back <Money cents={mine.balanceCents} currency={cur} />
                </span>
              ) : (
                <span
                  className={cn(
                    pill,
                    "border border-glass-border bg-glass font-bold text-negative",
                  )}
                >
                  You owe <Money cents={-mine.balanceCents} currency={cur} />
                </span>
              )}
              <span className={cn(pill, "border border-glass-border bg-glass font-semibold")}>
                Your share <Money cents={mine.shareCents} currency={cur} />
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-2.5 @min-[960px]:hidden">
          <PillButton
            icon={ArrowLeftRight}
            label="Settle up"
            className="h-14 flex-1 text-md"
            onClick={() => reveal(SETTLE_ID)}
          />
          <PillButton
            intent="primary"
            icon={Plus}
            label="Add expense"
            className="h-14 flex-1 text-md"
            onClick={() => reveal(ADD_ID)}
          />
        </div>

        {!mine && group.members.length > 0 && (
          <Glass as="section" className="gap-2 p-4">
            <h2 className="text-md font-bold">Who are you in this group?</h2>
            <p className={text({ variant: "muted" })}>
              Pick yourself so balances read “you get back” and “you owe”.
            </p>
            <div className={row({ wrap: true })}>
              {group.members.map((m) => (
                <Chip key={m.id} label={m.name} onClick={() => setMe(m.id)} />
              ))}
            </div>
          </Glass>
        )}

        {/* Member balances: 3 across, scrolling sideways past 3. */}
        <ul aria-label="Balances" className="-mx-1 flex snap-x gap-2.5 overflow-x-auto px-1 pb-1">
          {summary.members.map((m) => {
            const word = balanceWord(m.balanceCents, m.member.id === group.meId);
            return (
              <li key={m.member.id} className="flex w-[calc((100%-20px)/3)] shrink-0 snap-start">
                <Glass radius="lg" className="min-w-0 flex-1 gap-1.5 p-3">
                  <Avatar name={m.member.name} size={28} />
                  <span className="truncate text-sm font-semibold">{who(m.member.id)}</span>
                  <span className="truncate text-xs text-fg-muted">
                    paid <Money cents={m.paidCents} currency={cur} />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-xs text-fg-muted">{word}</span>
                    <Money
                      cents={m.balanceCents}
                      currency={cur}
                      signed
                      className={cn("text-sm font-bold", tone(m.balanceCents))}
                    />
                  </span>
                </Glass>
              </li>
            );
          })}
        </ul>

        {showCategories && (
          <Card
            title="Where it went"
            aside={`${summary.byCategory.length} categor${summary.byCategory.length === 1 ? "y" : "ies"}`}
          >
            <CategoryBar
              className="h-2.5"
              parts={summary.byCategory.map((c) => ({
                key: c.category,
                cents: c.totalCents,
                color: categorySwatch(c.category),
              }))}
            />
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {summary.byCategory.map((c) => (
                <li key={c.category} className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: categorySwatch(c.category) }}
                  />
                  <span className="min-w-0 flex-1 truncate">{c.category}</span>
                  <Money cents={c.totalCents} currency={cur} className="font-semibold" />
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Glass as="section" aria-labelledby="expenses-heading" className="px-4 py-1">
          <h2 id="expenses-heading" className="sr-only">
            Expenses
          </h2>
          {group.expenses.length === 0 ? (
            <p className={text({ variant: "muted", class: "py-4" })}>
              Nothing yet. Add the first expense.
            </p>
          ) : (
            <ul>
              {group.expenses.map((e, i) => (
                <ExpenseRow
                  key={e.id}
                  expense={e}
                  first={i === 0}
                  currency={cur}
                  who={who}
                  color={e.category ? categorySwatch(e.category) : undefined}
                  onDelete={() => dispatch({ type: "deleteExpense", groupId, expenseId: e.id })}
                />
              ))}
            </ul>
          )}
        </Glass>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <AddExpense group={group} />

        <Card id={SETTLE_ID} title="Settle up" className="scroll-mt-6">
          {summary.settlements.length === 0 ? (
            <p className={text({ variant: "muted" })}>Everyone is square.</p>
          ) : (
            <ul className="flex flex-col">
              {summary.settlements.map((s) => {
                const toMe = s.to === group.meId;
                const fromMe = s.from === group.meId;
                const phrase = `${who(s.from)} ${fromMe ? "pay" : "pays"} ${who(s.to, false)}`;
                return (
                  <li
                    key={`${s.from}-${s.to}`}
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-glass-divider py-3 first:border-t-0"
                  >
                    <Avatar name={nameOf(fromMe ? s.to : s.from)} size={36} />
                    <span className="min-w-32 flex-1 text-md font-semibold">{phrase}</span>
                    <Money
                      cents={s.amountCents}
                      currency={cur}
                      className={cn(
                        "text-md font-bold",
                        toMe && "text-positive",
                        fromMe && "text-negative",
                      )}
                    />
                    <Button
                      className="ml-auto rounded-full border-primary/40 bg-transparent px-4 text-sm text-primary hover:bg-nav-active"
                      aria-label={`Mark as paid: ${phrase}`}
                      onClick={() =>
                        dispatch({
                          type: "recordSettlement",
                          groupId,
                          from: s.from,
                          to: s.to,
                          amountCents: s.amountCents,
                        })
                      }
                    >
                      Mark as paid
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <People group={group} onSetMe={setMe} />
      </div>
    </div>
  );
}
