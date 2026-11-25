import { canRemoveMember, formatCents, type Group } from "@fairshare/core";
import { useExpenseForm, useFairshare, useGroup } from "@fairshare/core/react";
import { swatchAt } from "@fairshare/theme";
import {
  balance,
  balanceTone,
  bar,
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
import { Avatar, Button, Card, Chip, Dropdown, Field, H1, H2, Input, Muted } from "./ui";

export function GroupScreen({ groupId, onBack }: { groupId: string; onBack: () => void }) {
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
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerClassName="gap-4 p-4 pb-16" keyboardShouldPersistTaps="handled">
        <Pressable onPress={onBack} hitSlop={12}>
          <Text className={text({ variant: "link" })}>‹ Groups</Text>
        </Pressable>

        <View>
          <H1>{group.name}</H1>
          <Muted>
            {group.members.length} people · {group.expenses.length} expenses
          </Muted>
        </View>

        <View className={hero.root()}>
          <Text className={hero.label()}>Total spent</Text>
          <Text className={hero.value()}>{money(summary.totalCents)}</Text>
        </View>

        {/* Per person */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-3"
        >
          {summary.members.map((m) => (
            <View key={m.member.id} className={st.root({ class: "w-44" })}>
              <View className={row()}>
                <Avatar name={m.member.name} />
                <Text className={st.label()}>{m.member.name}</Text>
              </View>
              <Text className={st.value({ class: "mt-1" })}>{money(m.paidCents)}</Text>
              <Text className={st.sub()}>paid · share {money(m.shareCents)}</Text>
              <Text className={balance({ tone: balanceTone(m.balanceCents) })}>
                {m.balanceCents === 0
                  ? "settled"
                  : m.balanceCents > 0
                    ? `gets back ${money(m.balanceCents)}`
                    : `owes ${money(-m.balanceCents)}`}
              </Text>
            </View>
          ))}
        </ScrollView>

        <Card>
          <H2>Settle up</H2>
          {summary.settlements.length === 0 ? (
            <Muted>Everyone is square. 🎉</Muted>
          ) : (
            summary.settlements.map((s, i) => (
              <View key={i} className={row({ between: true })}>
                <Text className={text({ variant: "strong" })}>
                  {nameOf(s.from)} → {nameOf(s.to)}
                </Text>
                <Text className={text({ class: "font-bold" })}>{money(s.amountCents)}</Text>
              </View>
            ))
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
                  <Text className={text()}>{money(c.totalCents)}</Text>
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
          {group.expenses.map((e) => (
            <Pressable
              key={e.id}
              onLongPress={() =>
                Alert.alert("Delete expense?", e.description, [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => dispatch({ type: "deleteExpense", groupId, expenseId: e.id }),
                  },
                ])
              }
              className={listItem()}
            >
              <View className="flex-1">
                <Text className={text({ variant: "strong" })}>{e.description}</Text>
                <View className={row()}>
                  <Text className={text({ variant: "caption" })}>
                    {nameOf(e.paidBy)} paid · split {e.splitAmong.length}
                  </Text>
                  {e.category && (
                    <Text className={tag()} style={{ backgroundColor: catColor(e.category) }}>
                      {e.category}
                    </Text>
                  )}
                </View>
              </View>
              <Text className={text({ class: "font-bold" })}>{money(e.amountCents)}</Text>
            </Pressable>
          ))}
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
              {canRemoveMember(group, m.id) && (
                <Pressable
                  onPress={() => dispatch({ type: "removeMember", groupId, memberId: m.id })}
                  hitSlop={8}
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
  const money = (c: number) => formatCents(c, group.currency);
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
            labelFor={(id) => group.members.find((m) => m.id === id)?.name ?? "?"}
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
              label={m.name}
              selected={f.fields.splitAmong.includes(m.id)}
              onPress={() => f.set.toggleSplitMember(m.id)}
            />
          ))}
        </View>
      </Field>
      <Text className={f.error ? "text-xs text-danger" : text({ variant: "caption" })}>
        {f.error ?? (f.perPersonCents ? `≈ ${money(f.perPersonCents)} each` : " ")}
      </Text>
      <Button title="Add expense" intent="primary" disabled={!f.canSubmit} onPress={f.submit} />
    </Card>
  );
}
