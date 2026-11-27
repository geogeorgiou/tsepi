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
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import {
  Avatar,
  Button,
  Card,
  Chip,
  Dropdown,
  Field,
  Glass,
  H1,
  H2,
  Input,
  Money,
  Muted,
} from "./ui";

const pill = "rounded-full px-3 py-1.5";

export function GroupScreen({ groupId, onBack }: { groupId: string; onBack: () => void }) {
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
  const setMe = (memberId: Id) => dispatch({ type: "setMe", groupId, memberId });
  const st = stat();
  const b = bar();

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerClassName="gap-4 p-4 pb-16" keyboardShouldPersistTaps="handled">
        <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button">
          <Text className={text({ variant: "link" })}>‹ Groups</Text>
        </Pressable>

        <View>
          <H1>{group.name}</H1>
          <Muted>
            {group.members.length} people · {group.expenses.length} expenses
          </Muted>
        </View>

        <View className="gap-1">
          <Text className={text({ variant: "label" })}>Total spent</Text>
          <Money cents={summary.totalCents} currency={cur} hero size={48} />
          {mine && (
            <View className={row({ wrap: true, class: "mt-2" })}>
              {mine.balanceCents === 0 ? (
                <View className={cn(pill, "border border-glass-border")}>
                  <Text className="text-sm font-bold text-fg-muted">You're all settled</Text>
                </View>
              ) : mine.balanceCents > 0 ? (
                <View className={cn(pill, "bg-positive-soft")}>
                  <Text className="text-sm font-bold text-positive">
                    You get back <Money cents={mine.balanceCents} currency={cur} />
                  </Text>
                </View>
              ) : (
                <View className={cn(pill, "border border-glass-border")}>
                  <Text className="text-sm font-bold text-negative">
                    You owe <Money cents={-mine.balanceCents} currency={cur} />
                  </Text>
                </View>
              )}
              <View className={cn(pill, "border border-glass-border")}>
                <Text className="text-sm font-semibold text-fg">
                  Your share <Money cents={mine.shareCents} currency={cur} />
                </Text>
              </View>
            </View>
          )}
        </View>

        {!mine && group.members.length > 0 && (
          <Card>
            <H2>Who are you in this group?</H2>
            <Muted>Pick yourself so balances read “you get back” and “you owe”.</Muted>
            <View className={row({ wrap: true })}>
              {group.members.map((m) => (
                <Chip key={m.id} label={m.name} onPress={() => setMe(m.id)} />
              ))}
            </View>
          </Card>
        )}

        {/* Per person */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-3"
        >
          {summary.members.map((m) => (
            <Glass key={m.member.id} className="w-44 gap-0.5 p-4">
              <View className={row()}>
                <Avatar name={m.member.name} />
                <Text className={st.label()}>{who(m.member.id)}</Text>
              </View>
              <Money cents={m.paidCents} currency={cur} className={st.value({ class: "mt-1" })} />
              <Text className={st.sub()}>
                paid · share <Money cents={m.shareCents} currency={cur} />
              </Text>
              <Text className={balance({ tone: balanceTone(m.balanceCents) })}>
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
              </Text>
            </Glass>
          ))}
        </ScrollView>

        <Card>
          <H2>Settle up</H2>
          {summary.settlements.length === 0 ? (
            <Muted>Everyone is square. 🎉</Muted>
          ) : (
            summary.settlements.map((s) => {
              const toMe = s.to === group.meId;
              const fromMe = s.from === group.meId;
              return (
                <View key={`${s.from}-${s.to}`} className={row()}>
                  <Text className={text({ variant: "strong", class: "flex-1" })}>
                    {who(s.from)} {fromMe ? "pay" : "pays"} {who(s.to, false)}{" "}
                    <Money
                      cents={s.amountCents}
                      currency={cur}
                      className={cn(toMe && "text-positive", fromMe && "text-negative")}
                    />
                  </Text>
                  <Button
                    title="Mark as paid"
                    onPress={() =>
                      dispatch({
                        type: "recordSettlement",
                        groupId,
                        from: s.from,
                        to: s.to,
                        amountCents: s.amountCents,
                      })
                    }
                  />
                </View>
              );
            })
          )}
        </Card>

        <AddExpense group={group} />

        <Card>
          <View className={row({ between: true })}>
            <H2>Track categories</H2>
            <Switch
              value={group.trackCategories}
              onValueChange={(enabled) =>
                dispatch({ type: "setTrackCategories", groupId, enabled })
              }
              trackColorOnClassName="accent-primary"
              trackColorOffClassName="accent-border"
            />
          </View>
          {group.trackCategories &&
            summary.byCategory.map((c) => (
              <View key={c.category} className="gap-1">
                <View className={row({ between: true })}>
                  <Text className={text()}>{c.category}</Text>
                  <Money cents={c.totalCents} currency={cur} className={text()} />
                </View>
                <View className={b.track()}>
                  <View
                    className={b.fill()}
                    style={{
                      width: `${(c.totalCents / summary.totalCents) * 100}%`,
                      backgroundColor: catColor(c.category),
                    }}
                  />
                </View>
              </View>
            ))}
        </Card>

        <Card>
          <H2>Expenses</H2>
          {group.expenses.length === 0 && <Muted>Nothing yet — add the first one above.</Muted>}
          {group.expenses.map((e) => {
            const settlement = e.kind === "settlement";
            const title = settlement
              ? `${who(e.paidBy)} paid ${who(e.splitAmong[0] ?? "", false)}`
              : e.description;
            return (
              <Pressable
                key={e.id}
                onLongPress={() =>
                  Alert.alert(settlement ? "Delete settlement?" : "Delete expense?", title, [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Delete",
                      style: "destructive",
                      onPress: () => dispatch({ type: "deleteExpense", groupId, expenseId: e.id }),
                    },
                  ])
                }
                className={listItem({ class: "border-glass-divider" })}
              >
                <View className="flex-1">
                  <Text className={text({ variant: "strong" })}>{title}</Text>
                  <View className={row()}>
                    <Text className={text({ variant: "caption" })}>
                      {settlement
                        ? "Settlement"
                        : `${who(e.paidBy)} paid · split ${e.splitAmong.length}`}
                    </Text>
                    {e.category && (
                      <Text className={tag()} style={{ backgroundColor: catColor(e.category) }}>
                        {e.category}
                      </Text>
                    )}
                  </View>
                </View>
                <Money
                  cents={e.amountCents}
                  currency={cur}
                  className={text({ class: "font-bold" })}
                />
              </Pressable>
            );
          })}
          {group.expenses.length > 0 && (
            <Text className={text({ variant: "caption" })}>
              Long-press an expense to delete it.
            </Text>
          )}
        </Card>

        <Card>
          <H2>People</H2>
          {group.members.map((m) => (
            <View key={m.id} className={row()}>
              <Avatar name={m.name} />
              <Text className={text({ class: "flex-1" })}>{m.name}</Text>
              {m.id === group.meId ? (
                <Text className="text-xs font-semibold text-primary">You</Text>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${m.name} is me`}
                  onPress={() => setMe(m.id)}
                  className="min-h-11 justify-center px-2"
                >
                  <Text className="text-xs font-semibold text-primary">That's me</Text>
                </Pressable>
              )}
              {canRemoveMember(group, m.id) && (
                <Pressable
                  onPress={() => dispatch({ type: "removeMember", groupId, memberId: m.id })}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${m.name}`}
                >
                  <Text className="text-lg text-fg-muted">×</Text>
                </Pressable>
              )}
            </View>
          ))}
          <View className={row()}>
            <Input
              className="w-auto min-w-0 flex-1"
              value={newMember}
              onChangeText={setNewMember}
              placeholder="Add person"
              autoCapitalize="words"
            />
            <Button
              title="Add"
              disabled={!newMember.trim()}
              onPress={() => {
                dispatch({ type: "addMember", groupId, name: newMember });
                setNewMember("");
              }}
            />
          </View>
        </Card>

        <Button
          title="Delete group"
          intent="danger"
          onPress={() =>
            Alert.alert(`Delete "${group.name}"?`, "This can't be undone.", [
              { text: "Cancel", style: "cancel" },
              {
                text: "Delete",
                style: "destructive",
                onPress: () => {
                  dispatch({ type: "deleteGroup", groupId });
                  onBack();
                },
              },
            ])
          }
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function AddExpense({ group }: { group: Group }) {
  // Same hook the web form uses — only the rendering differs.
  const f = useExpenseForm(group);
  const memberIds = group.members.map((m) => m.id);

  return (
    <Card>
      <H2>Add expense</H2>
      <Field label="What for?">
        <Input
          value={f.fields.description}
          onChangeText={f.set.setDescription}
          placeholder="Dinner at Ramiro"
        />
      </Field>
      <Field label={`Amount (${group.currency})`}>
        <Input
          value={f.fields.amount}
          onChangeText={f.set.setAmount}
          placeholder="0.00"
          keyboardType="decimal-pad"
        />
      </Field>
      {memberIds.length > 0 && (
        <Field label="Paid by">
          <Dropdown
            value={f.fields.paidBy}
            options={memberIds}
            onChange={f.set.setPaidBy}
            labelFor={(id) => {
              const name = group.members.find((m) => m.id === id)?.name ?? "?";
              return id === group.meId ? `${name} (you)` : name;
            }}
          />
        </Field>
      )}
      {group.trackCategories && (
        <Field label="Category">
          <Dropdown
            value={f.fields.category}
            options={f.categoryOptions}
            onChange={f.set.setCategory}
          />
        </Field>
      )}
      {group.trackCategories && f.showCustomCategory && (
        <Field label="Custom category">
          <Input
            value={f.fields.customCategory}
            onChangeText={f.set.setCustomCategory}
            placeholder="e.g. Transport"
          />
        </Field>
      )}
      <Field label="Split equally between">
        <View className={row({ wrap: true })}>
          {group.members.map((m) => (
            <Chip
              key={m.id}
              label={m.id === group.meId ? "You" : m.name}
              selected={f.fields.splitAmong.includes(m.id)}
              onPress={() => f.set.toggleSplitMember(m.id)}
            />
          ))}
        </View>
      </Field>
      <Text className={f.error ? "text-xs text-danger" : text({ variant: "caption" })}>
        {f.error ??
          (f.perPersonCents ? (
            <>
              ≈ <Money cents={f.perPersonCents} currency={group.currency} /> each
            </>
          ) : (
            " "
          ))}
      </Text>
      <Button title="Add expense" intent="primary" disabled={!f.canSubmit} onPress={f.submit} />
    </Card>
  );
}
