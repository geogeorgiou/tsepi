import { canRemoveMember, type Group, type Id } from "@fairshare/core";
import { useExpenseForm, useFairshare, useGroup } from "@fairshare/core/react";
import { swatchAt } from "@fairshare/theme";
import {
  balance,
  balanceTone,
  bar,
  cn,
  listItem,
  row,
  stat,
  tag,
  text,
} from "@fairshare/theme/recipes";
import { ArrowLeftRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Avatar, Button, Chip, Field, Glass, IconButton, Input, Money, Select } from "./ui";

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <Glass as="section" className="gap-3 p-4 md:p-6">
    <h2 className={text({ variant: "h2" })}>{title}</h2>
    {children}
  </Glass>
);

const pill = "rounded-full px-3 py-1.5 text-sm font-bold";

export function GroupView({ groupId }: { groupId: string }) {
  const { dispatch } = useFairshare();
  const { group, summary } = useGroup(groupId);
  const [newMember, setNewMember] = useState("");
  if (!group || !summary) return null;

  const cur = group.currency;
  const catColor = (c: string) => swatchAt(group.categories.indexOf(c));
  const nameOf = (id: Id) => group.members.find((m) => m.id === id)?.name ?? "?";
  /** "You" for me, the name for anyone else. Lower-case when it isn't the subject. */
  const who = (id: Id, subject = true) =>
    id === group.meId ? (subject ? "You" : "you") : nameOf(id);
  const mine = summary.members.find((m) => m.member.id === group.meId);
  const st = stat();
  const b = bar();
  const setMe = (memberId: Id) => dispatch({ type: "setMe", groupId, memberId });

  return (
    <div className="flex flex-col gap-6">
      <Glass
        as="header"
        radius="2xl"
        className="flex-row flex-wrap items-end justify-between gap-4 p-6"
      >
        <div className="flex flex-col gap-2">
          <p className={text({ variant: "label" })}>
            {group.name} · {group.members.length} people · {group.expenses.length} expenses
          </p>
          <Money cents={summary.totalCents} currency={cur} hero size={56} />
          {mine && (
            <div className={row({ wrap: true, class: "mt-1" })}>
              {mine.balanceCents === 0 ? (
                <span className={cn(pill, "border border-glass-border text-fg-muted")}>
                  You're all settled
                </span>
              ) : mine.balanceCents > 0 ? (
                <span className={cn(pill, "bg-positive-soft text-positive")}>
                  You get back <Money cents={mine.balanceCents} currency={cur} />
                </span>
              ) : (
                <span className={cn(pill, "border border-glass-border text-negative")}>
                  You owe <Money cents={-mine.balanceCents} currency={cur} />
                </span>
              )}
              <span className={cn(pill, "border border-glass-border font-semibold")}>
                Your share <Money cents={mine.shareCents} currency={cur} />
              </span>
            </div>
          )}
        </div>
        <div className={row()}>
          <label className={cn(row(), "text-sm")}>
            <input
              type="checkbox"
              className="accent-primary"
              checked={group.trackCategories}
              onChange={(e) =>
                dispatch({ type: "setTrackCategories", groupId, enabled: e.target.checked })
              }
            />
            Track categories
          </label>
          <Button
            intent="danger"
            onClick={() =>
              confirm(`Delete "${group.name}"?`) && dispatch({ type: "deleteGroup", groupId })
            }
          >
            Delete group
          </Button>
        </div>
      </Glass>

      {!mine && group.members.length > 0 && (
        <Glass as="section" className="gap-2 p-4">
          <h2 className={text({ variant: "h2" })}>Who are you in this group?</h2>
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

      <section className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
        {summary.members.map((m) => (
          <Glass key={m.member.id} className="gap-0.5 p-4">
            <span className={st.label({ class: "flex items-center gap-2" })}>
              <Avatar name={m.member.name} /> {who(m.member.id)}
            </span>
            <span className={st.value()}>
              <Money cents={m.paidCents} currency={cur} />
            </span>
            <span className={st.sub()}>
              paid · share <Money cents={m.shareCents} currency={cur} />
            </span>
            <span className={balance({ tone: balanceTone(m.balanceCents) })}>
              {m.balanceCents === 0 ? (
                "settled"
              ) : (
                <>
                  {m.member.id === group.meId
                    ? m.balanceCents > 0
                      ? "get back "
                      : "owe "
                    : m.balanceCents > 0
                      ? "gets back "
                      : "owes "}
                  <Money cents={Math.abs(m.balanceCents)} currency={cur} />
                </>
              )}
            </span>
          </Glass>
        ))}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          <AddExpense group={group} />

          <Card title="Expenses">
            {group.expenses.length === 0 && (
              <p className={text({ variant: "muted" })}>Nothing yet — add the first one above.</p>
            )}
            <ul>
              {group.expenses.map((e, i) => {
                const settlement = e.kind === "settlement";
                const to = e.splitAmong[0] ?? "";
                return (
                  <li
                    key={e.id}
                    className={listItem({ first: i === 0, class: "border-glass-divider" })}
                  >
                    <div className="flex min-w-0 flex-1 flex-col">
                      {settlement ? (
                        <span className="flex items-center gap-2 font-semibold">
                          <ArrowLeftRight size={16} strokeWidth={2.6} aria-hidden="true" />
                          {who(e.paidBy)} paid {who(to, false)}
                        </span>
                      ) : (
                        <span className="font-semibold">{e.description}</span>
                      )}
                      <span className={text({ variant: "caption" })}>
                        {settlement ? (
                          "Settlement"
                        ) : (
                          <>
                            {who(e.paidBy)} paid · split {e.splitAmong.length} way
                            {e.splitAmong.length > 1 ? "s" : ""}
                          </>
                        )}
                        {e.category && (
                          <span
                            className={tag({ class: "ml-2 py-px" })}
                            style={{ background: catColor(e.category) }}
                          >
                            {e.category}
                          </span>
                        )}
                      </span>
                    </div>
                    <Money cents={e.amountCents} currency={cur} className="font-bold" />
                    <IconButton
                      aria-label={settlement ? "Delete settlement" : "Delete expense"}
                      onClick={() => dispatch({ type: "deleteExpense", groupId, expenseId: e.id })}
                    />
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card title="Settle up">
            {summary.settlements.length === 0 ? (
              <p className={text({ variant: "muted" })}>Everyone is square. 🎉</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {summary.settlements.map((s) => {
                  const toMe = s.to === group.meId;
                  const fromMe = s.from === group.meId;
                  return (
                    <li
                      key={`${s.from}-${s.to}`}
                      className="flex flex-wrap items-center gap-2 py-1"
                    >
                      <span className="flex-1 font-semibold">
                        {who(s.from)} {fromMe ? "pay" : "pays"} {who(s.to, false)}
                      </span>
                      <Money
                        cents={s.amountCents}
                        currency={cur}
                        className={cn(
                          "font-bold",
                          toMe && "text-positive",
                          fromMe && "text-negative",
                        )}
                      />
                      <Button
                        className="px-3 py-1.5 text-sm"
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

          {group.trackCategories && summary.byCategory.length > 0 && (
            <Card title="By category">
              {summary.byCategory.map((c) => (
                <div key={c.category} className="flex flex-col gap-1">
                  <div className={row({ between: true, class: "text-sm" })}>
                    <span>{c.category}</span>
                    <Money cents={c.totalCents} currency={cur} />
                  </div>
                  <div className={b.track()}>
                    <div
                      className={b.fill()}
                      style={{
                        width: `${(c.totalCents / summary.totalCents) * 100}%`,
                        background: catColor(c.category),
                      }}
                    />
                  </div>
                </div>
              ))}
            </Card>
          )}

          <Card title="People">
            <ul>
              {group.members.map((m) => (
                <li key={m.id} className="flex min-h-11 items-center gap-2 py-1">
                  <Avatar name={m.name} /> {m.name}
                  {m.id === group.meId ? (
                    <span
                      className={text({ variant: "caption", class: "font-semibold text-primary" })}
                    >
                      You
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="min-h-11 rounded-sm px-2 text-xs font-semibold text-primary hover:bg-nav-active"
                      onClick={() => setMe(m.id)}
                    >
                      That's me
                    </button>
                  )}
                  {canRemoveMember(group, m.id) && (
                    <IconButton
                      aria-label={`Remove ${m.name}`}
                      onClick={() => dispatch({ type: "removeMember", groupId, memberId: m.id })}
                    />
                  )}
                </li>
              ))}
            </ul>
            <form
              className={row()}
              onSubmit={(e) => {
                e.preventDefault();
                dispatch({ type: "addMember", groupId, name: newMember });
                setNewMember("");
              }}
            >
              <Input
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
                placeholder="Add person"
              />
              <Button disabled={!newMember.trim()}>Add</Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

function AddExpense({ group }: { group: Group }) {
  const f = useExpenseForm(group);

  return (
    <Glass
      as="form"
      className="gap-3 p-4 md:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        f.submit();
      }}
    >
      <h2 className={text({ variant: "h2" })}>Add expense</h2>
      <div className="grid gap-3 md:grid-cols-2">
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

      <div className={row({ between: true })}>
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
        <Button intent="primary" type="submit" disabled={!f.canSubmit}>
          Add expense
        </Button>
      </div>
    </Glass>
  );
}
