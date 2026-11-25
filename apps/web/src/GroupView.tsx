import { canRemoveMember, formatCents, type Group } from "@fairshare/core";
import { useExpenseForm, useFairshare, useGroup } from "@fairshare/core/react";
import { swatchAt } from "@fairshare/theme";
import {
  balance,
  balanceTone,
  bar,
  card,
  cn,
  listItem,
  row,
  stat,
  tag,
  text,
} from "@fairshare/theme/recipes";
import { useState, type ReactNode } from "react";
import { Avatar, Button, Chip, Field, IconButton, Input, Select } from "./ui";

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className={card({ class: "md:p-6" })}>
    <h2 className={text({ variant: "h2" })}>{title}</h2>
    {children}
  </section>
);

export function GroupView({ groupId }: { groupId: string }) {
  const { dispatch } = useFairshare();
  const { group, summary } = useGroup(groupId);
  const [newMember, setNewMember] = useState("");
  if (!group || !summary) return null;

  const money = (c: number) => formatCents(c, group.currency);
  const catColor = (c: string) => swatchAt(group.categories.indexOf(c));
  const nameOf = (id: string) => group.members.find((m) => m.id === id)?.name ?? "?";
  const hero = stat({ hero: true });
  const st = stat();
  const b = bar();

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={text({ variant: "title" })}>{group.name}</h1>
          <p className={text({ variant: "muted" })}>
            {group.members.length} people · {group.expenses.length} expenses
          </p>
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
      </header>

      <section className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
        <div className={hero.root()}>
          <span className={hero.label()}>Total spent</span>
          <span className={hero.value({ class: "text-xl" })}>{money(summary.totalCents)}</span>
        </div>
        {summary.members.map((m) => (
          <div key={m.member.id} className={st.root()}>
            <span className={st.label({ class: "flex items-center gap-2" })}>
              <Avatar name={m.member.name} /> {m.member.name}
            </span>
            <span className={st.value()}>{money(m.paidCents)}</span>
            <span className={st.sub()}>paid · share {money(m.shareCents)}</span>
            <span className={balance({ tone: balanceTone(m.balanceCents) })}>
              {m.balanceCents === 0
                ? "settled"
                : m.balanceCents > 0
                  ? `gets back ${money(m.balanceCents)}`
                  : `owes ${money(-m.balanceCents)}`}
            </span>
          </div>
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
              {group.expenses.map((e, i) => (
                <li key={e.id} className={listItem({ first: i === 0 })}>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="font-semibold">{e.description}</span>
                    <span className={text({ variant: "caption" })}>
                      {nameOf(e.paidBy)} paid · split {e.splitAmong.length} way
                      {e.splitAmong.length > 1 ? "s" : ""}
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
                  <span className="font-bold tabular-nums">{money(e.amountCents)}</span>
                  <IconButton
                    aria-label="Delete expense"
                    onClick={() => dispatch({ type: "deleteExpense", groupId, expenseId: e.id })}
                  />
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card title="Settle up">
            {summary.settlements.length === 0 ? (
              <p className={text({ variant: "muted" })}>Everyone is square. 🎉</p>
            ) : (
              <ul>
                {summary.settlements.map((s, i) => (
                  <li key={i} className="flex items-center gap-1 py-2">
                    <b>{nameOf(s.from)}</b> → <b>{nameOf(s.to)}</b>
                    <span className="ml-auto font-bold tabular-nums">{money(s.amountCents)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {group.trackCategories && summary.byCategory.length > 0 && (
            <Card title="By category">
              {summary.byCategory.map((c) => (
                <div key={c.category} className="flex flex-col gap-1">
                  <div className={row({ between: true, class: "text-sm" })}>
                    <span>{c.category}</span>
                    <span>{money(c.totalCents)}</span>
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
                <li key={m.id} className="flex items-center gap-2 py-1">
                  <Avatar name={m.name} /> {m.name}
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
  const money = (c: number) => formatCents(c, group.currency);

  return (
    <form
      className={card({ class: "md:p-6" })}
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
                {m.name}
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
              label={m.name}
              selected={f.fields.splitAmong.includes(m.id)}
              onClick={() => f.set.toggleSplitMember(m.id)}
            />
          ))}
        </div>
      </div>

      <div className={row({ between: true })}>
        <span className={f.error ? "text-xs text-danger" : text({ variant: "caption" })}>
          {f.error ?? (f.perPersonCents ? `≈ ${money(f.perPersonCents)} each` : " ")}
        </span>
        <Button intent="primary" type="submit" disabled={!f.canSubmit}>
          Add expense
        </Button>
      </div>
    </form>
  );
}
