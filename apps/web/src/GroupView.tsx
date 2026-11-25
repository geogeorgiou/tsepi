import { canRemoveMember, formatCents, type Group } from "@fairshare/core";
import { useExpenseForm, useFairshare, useGroup } from "@fairshare/core/react";
import { colors, swatchAt, swatchFor } from "@fairshare/theme";
import { useState } from "react";

export function GroupView({ groupId }: { groupId: string }) {
  const { dispatch } = useFairshare();
  const { group, summary } = useGroup(groupId);
  const [newMember, setNewMember] = useState("");
  if (!group || !summary) return null;

  const money = (c: number) => formatCents(c, group.currency);
  const catColor = (c: string) => swatchAt(group.categories.indexOf(c));
  const nameOf = (id: string) => group.members.find((m) => m.id === id)?.name ?? "?";

  return (
    <div className="group">
      <header className="group-header">
        <div>
          <h1 className="title">{group.name}</h1>
          <p className="muted">
            {group.members.length} people · {group.expenses.length} expenses
          </p>
        </div>
        <div className="row">
          <label className="toggle">
            <input
              type="checkbox"
              checked={group.trackCategories}
              onChange={(e) =>
                dispatch({ type: "setTrackCategories", groupId, enabled: e.target.checked })
              }
            />
            Track categories
          </label>
          <button
            className="btn btn-ghost danger"
            onClick={() =>
              confirm(`Delete "${group.name}"?`) && dispatch({ type: "deleteGroup", groupId })
            }
          >
            Delete group
          </button>
        </div>
      </header>

      <section className="stats">
        <div className="stat stat-hero">
          <span className="stat-label">Total spent</span>
          <span className="stat-value">{money(summary.totalCents)}</span>
        </div>
        {summary.members.map((m) => (
          <div key={m.member.id} className="stat">
            <span className="stat-label">
              <Avatar name={m.member.name} /> {m.member.name}
            </span>
            <span className="stat-value sm">{money(m.paidCents)}</span>
            <span className="stat-sub">paid · share {money(m.shareCents)}</span>
            <Balance cents={m.balanceCents} money={money} />
          </div>
        ))}
      </section>

      <div className="columns">
        <div className="col">
          <AddExpense group={group} />

          <section className="card">
            <h2 className="h2">Expenses</h2>
            {group.expenses.length === 0 && (
              <p className="muted">Nothing yet — add the first one above.</p>
            )}
            <ul className="expense-list">
              {group.expenses.map((e) => (
                <li key={e.id} className="expense">
                  <div className="expense-main">
                    <span className="expense-title">{e.description}</span>
                    <span className="muted small">
                      {nameOf(e.paidBy)} paid · split {e.splitAmong.length} way
                      {e.splitAmong.length > 1 ? "s" : ""}
                      {e.category && (
                        <span className="tag" style={{ background: catColor(e.category) }}>
                          {e.category}
                        </span>
                      )}
                    </span>
                  </div>
                  <span className="expense-amount">{money(e.amountCents)}</span>
                  <button
                    className="icon-btn"
                    aria-label="Delete expense"
                    onClick={() => dispatch({ type: "deleteExpense", groupId, expenseId: e.id })}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="col side">
          <section className="card">
            <h2 className="h2">Settle up</h2>
            {summary.settlements.length === 0 ? (
              <p className="muted">Everyone is square. 🎉</p>
            ) : (
              <ul className="settle-list">
                {summary.settlements.map((s, i) => (
                  <li key={i}>
                    <b>{nameOf(s.from)}</b> → <b>{nameOf(s.to)}</b>
                    <span className="settle-amount">{money(s.amountCents)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {group.trackCategories && summary.byCategory.length > 0 && (
            <section className="card">
              <h2 className="h2">By category</h2>
              {summary.byCategory.map((c) => (
                <div key={c.category} className="bar-row">
                  <div className="bar-label">
                    <span>{c.category}</span>
                    <span>{money(c.totalCents)}</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${(c.totalCents / summary.totalCents) * 100}%`,
                        background: catColor(c.category),
                      }}
                    />
                  </div>
                </div>
              ))}
            </section>
          )}

          <section className="card">
            <h2 className="h2">People</h2>
            <ul className="member-list">
              {group.members.map((m) => (
                <li key={m.id}>
                  <Avatar name={m.name} /> {m.name}
                  {canRemoveMember(group, m.id) && (
                    <button
                      className="icon-btn"
                      aria-label={`Remove ${m.name}`}
                      onClick={() => dispatch({ type: "removeMember", groupId, memberId: m.id })}
                    >
                      ×
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                dispatch({ type: "addMember", groupId, name: newMember });
                setNewMember("");
              }}
            >
              <input
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
                placeholder="Add person"
              />
              <button className="btn" disabled={!newMember.trim()}>
                Add
              </button>
            </form>
          </section>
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
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        f.submit();
      }}
    >
      <h2 className="h2">Add expense</h2>
      <div className="grid-2">
        <label className="field">
          <span>What for?</span>
          <input
            value={f.fields.description}
            onChange={(e) => f.set.setDescription(e.target.value)}
            placeholder="Dinner at Ramiro"
          />
        </label>
        <label className="field">
          <span>Amount ({group.currency})</span>
          <input
            inputMode="decimal"
            value={f.fields.amount}
            onChange={(e) => f.set.setAmount(e.target.value)}
            placeholder="0.00"
          />
        </label>
        <label className="field">
          <span>Paid by</span>
          <select value={f.fields.paidBy} onChange={(e) => f.set.setPaidBy(e.target.value)}>
            {group.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        {group.trackCategories && (
          <label className="field">
            <span>Category</span>
            <select value={f.fields.category} onChange={(e) => f.set.setCategory(e.target.value)}>
              {f.categoryOptions.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        )}
        {group.trackCategories && f.showCustomCategory && (
          <label className="field">
            <span>Custom category</span>
            <input
              value={f.fields.customCategory}
              onChange={(e) => f.set.setCustomCategory(e.target.value)}
              placeholder="e.g. Transport"
            />
          </label>
        )}
      </div>

      <div className="field">
        <span>Split equally between</span>
        <div className="chips">
          {group.members.map((m) => {
            const on = f.fields.splitAmong.includes(m.id);
            return (
              <button
                type="button"
                key={m.id}
                className={"chip selectable" + (on ? " on" : "")}
                onClick={() => f.set.toggleSplitMember(m.id)}
              >
                {on ? "✓ " : ""}
                {m.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="row between">
        <span className={f.error ? "error small" : "muted small"}>
          {f.error ?? (f.perPersonCents ? `≈ ${money(f.perPersonCents)} each` : " ")}
        </span>
        <button className="btn btn-primary" type="submit" disabled={!f.canSubmit}>
          Add expense
        </button>
      </div>
    </form>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="avatar" style={{ background: swatchFor(name) }}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

function Balance({ cents, money }: { cents: number; money: (c: number) => string }) {
  if (cents === 0) return <span className="balance">settled</span>;
  return (
    <span className="balance" style={{ color: cents > 0 ? colors.positive : colors.negative }}>
      {cents > 0 ? `gets back ${money(cents)}` : `owes ${money(-cents)}`}
    </span>
  );
}
