import { canRemoveMember, type Expense, type Group, type Id } from "@fairshare/core";
import { useExpenseForm, useFairshare, useGroup } from "@fairshare/core/react";
import { swatchAt } from "@fairshare/theme";
import { cn, row, text } from "@fairshare/theme/recipes";
import { ArrowLeftRight, ChevronLeft, Ellipsis, Plus, Receipt } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { href, navigate, type GroupFocus } from "./routes";
import {
  Avatar,
  Button,
  CategoryBar,
  Chip,
  Field,
  Glass,
  IconButton,
  Input,
  Money,
  PillButton,
  Select,
  Tile,
} from "./ui";

const pill = "rounded-full px-3 py-1.5 text-[13px]";
const ADD_ID = "add-expense";
const SETTLE_ID = "settle-up";

const tone = (cents: number) =>
  cents > 0 ? "text-positive" : cents < 0 ? "text-negative" : "text-fg-muted";

function Card({
  id,
  title,
  aside,
  children,
  className,
}: {
  id?: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Glass
      as="section"
      id={id}
      aria-labelledby={id && `${id}-heading`}
      className={cn("gap-3 p-4", className)}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={id && `${id}-heading`} tabIndex={-1} className="text-md font-bold">
          {title}
        </h2>
        {aside && <span className="text-xs text-fg-muted">{aside}</span>}
      </div>
      {children}
    </Glass>
  );
}

/** Scrolls a section into view and moves focus to it (its first field or heading). */
function reveal(sectionId: string) {
  const section = document.getElementById(sectionId);
  if (!section) return;
  section.scrollIntoView({ behavior: "smooth", block: "start" });
  const target =
    sectionId === ADD_ID
      ? section.querySelector<HTMLElement>("input")
      : document.getElementById(`${sectionId}-heading`);
  target?.focus({ preventScroll: true });
}

/**
 * Group page (artboard `Group`, web layout): a centred 720px column, or two columns once the
 * main area is wide enough. `focus` scrolls to the add form or Settle up on arrival.
 */
export function GroupView({ groupId, focus }: { groupId: string; focus?: GroupFocus }) {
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
  const catColor = (c: string) => swatchAt(group.categories.indexOf(c));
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
            const me = m.member.id === group.meId;
            const word =
              m.balanceCents === 0
                ? "settled"
                : m.balanceCents > 0
                  ? me
                    ? "get back"
                    : "gets back"
                  : me
                    ? "owe"
                    : "owes";
            return (
              <li key={m.member.id} className="flex w-[calc((100%-20px)/3)] shrink-0 snap-start">
                <Glass radius="lg" className="min-w-0 flex-1 gap-1.5 rounded-[20px] p-3">
                  <Avatar name={m.member.name} size={28} />
                  <span className="truncate text-[13px] font-semibold">{who(m.member.id)}</span>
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
                color: catColor(c.category),
              }))}
            />
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
              {summary.byCategory.map((c) => (
                <li key={c.category} className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: catColor(c.category) }}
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
                  color={e.category ? catColor(e.category) : undefined}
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
            <ul className="flex flex-col gap-2">
              {summary.settlements.map((s) => {
                const toMe = s.to === group.meId;
                const fromMe = s.from === group.meId;
                const phrase = `${who(s.from)} ${fromMe ? "pay" : "pays"} ${who(s.to, false)}`;
                return (
                  <li
                    key={`${s.from}-${s.to}`}
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[18px] bg-glass p-3 reduce-transparency:bg-surface-alt"
                  >
                    <Avatar name={nameOf(fromMe ? s.to : s.from)} size={36} />
                    <span className="min-w-32 flex-1 text-[15px] font-semibold">{phrase}</span>
                    <Money
                      cents={s.amountCents}
                      currency={cur}
                      className={cn(
                        "text-[15px] font-bold",
                        toMe && "text-positive",
                        fromMe && "text-negative",
                      )}
                    />
                    <Button
                      className="ml-auto rounded-full border-primary/40 bg-glass px-4 text-sm text-primary hover:bg-nav-active"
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

function ExpenseRow({
  expense: e,
  first,
  currency,
  who,
  color,
  onDelete,
}: {
  expense: Expense;
  first: boolean;
  currency: string;
  who: (id: Id, subject?: boolean) => string;
  color?: string;
  onDelete: () => void;
}) {
  const settlement = e.kind === "settlement";
  const to = e.splitAmong[0] ?? "";
  const n = e.splitAmong.length;
  return (
    <li className={cn("flex items-center gap-3 py-3", !first && "border-t border-glass-divider")}>
      {settlement ? (
        <Tile className="bg-positive-soft text-positive">
          <ArrowLeftRight size={18} strokeWidth={2.6} />
        </Tile>
      ) : e.category ? (
        <Tile color={color}>{categoryInitials(e.category)}</Tile>
      ) : (
        <Tile className="border border-glass-border bg-glass text-fg">
          <Receipt size={18} strokeWidth={2.4} />
        </Tile>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[15px] font-semibold">
          {settlement ? `${who(e.paidBy)} paid ${who(to, false)}` : e.description}
        </span>
        <span className="truncate text-xs text-fg-muted">
          {settlement ? "Settlement" : `${who(e.paidBy)} paid · split ${n}`}
          {e.category && ` · ${e.category}`}
        </span>
      </div>
      <Money cents={e.amountCents} currency={currency} className="text-[15px] font-bold" />
      <IconButton
        aria-label={settlement ? "Delete settlement" : `Delete ${e.description}`}
        onClick={onDelete}
      />
    </li>
  );
}

/** "Food" → "FD", "Eating out" → "EO": first and last letter, or the first two words' initials. */
function categoryInitials(category: string) {
  const words = category.trim().split(/\s+/);
  const letters =
    words.length > 1
      ? words[0]!.charAt(0) + words[1]!.charAt(0)
      : category.charAt(0) + category.slice(-1);
  return letters.toUpperCase();
}

/** The "⋯" circle: track categories and delete the group. Closes on outside click or Escape. */
function OptionsMenu({ group }: { group: Group }) {
  const { dispatch } = useFairshare();
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (e: Event) => {
      const el = ref.current;
      if (!el?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !el.contains(e.target as Node)) {
        el.open = false;
      }
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details ref={ref} className="relative shrink-0">
      <summary
        aria-label="Group options"
        className="flex cursor-pointer list-none rounded-full [&::-webkit-details-marker]:hidden"
      >
        <Glass radius="full" className="size-11 items-center justify-center">
          <Ellipsis size={20} strokeWidth={2.4} aria-hidden="true" />
        </Glass>
      </summary>
      <Glass
        strong
        radius="lg"
        className="absolute top-13 right-0 z-10 w-60 gap-1 p-2 no-backdrop:bg-surface"
      >
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 text-sm font-medium hover:bg-glass">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={group.trackCategories}
            onChange={(e) =>
              dispatch({ type: "setTrackCategories", groupId: group.id, enabled: e.target.checked })
            }
          />
          Track categories
        </label>
        <button
          type="button"
          className="flex min-h-11 items-center rounded-md px-3 text-left text-sm font-semibold text-danger hover:bg-glass"
          onClick={() => {
            if (!confirm(`Delete "${group.name}"?`)) return;
            dispatch({ type: "deleteGroup", groupId: group.id });
            navigate(href.home);
          }}
        >
          Delete group
        </button>
      </Glass>
    </details>
  );
}

function People({ group, onSetMe }: { group: Group; onSetMe: (id: Id) => void }) {
  const { dispatch } = useFairshare();
  const [newMember, setNewMember] = useState("");
  return (
    <Card id="people" title="People" aside={`${group.members.length}`}>
      <ul>
        {group.members.map((m) => (
          <li key={m.id} className="flex min-h-11 items-center gap-3 py-1">
            <Avatar name={m.name} size={32} />
            <span className="min-w-0 flex-1 truncate font-medium">{m.name}</span>
            {m.id === group.meId ? (
              <span className="px-2 text-xs font-semibold text-primary">You</span>
            ) : (
              <button
                type="button"
                className="min-h-11 rounded-full px-3 text-xs font-semibold text-primary hover:bg-nav-active"
                onClick={() => onSetMe(m.id)}
              >
                That's me
              </button>
            )}
            {canRemoveMember(group, m.id) && (
              <IconButton
                aria-label={`Remove ${m.name}`}
                onClick={() =>
                  dispatch({ type: "removeMember", groupId: group.id, memberId: m.id })
                }
              />
            )}
          </li>
        ))}
      </ul>
      <form
        className={row()}
        onSubmit={(e) => {
          e.preventDefault();
          dispatch({ type: "addMember", groupId: group.id, name: newMember });
          setNewMember("");
        }}
      >
        <Input
          aria-label="Name"
          value={newMember}
          onChange={(e) => setNewMember(e.target.value)}
          placeholder="Add person"
        />
        <Button disabled={!newMember.trim()}>Add</Button>
      </form>
    </Card>
  );
}

function AddExpense({ group }: { group: Group }) {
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
