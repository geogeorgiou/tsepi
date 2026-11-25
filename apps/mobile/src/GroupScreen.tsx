import { canRemoveMember, formatCents, type Group } from "@fairshare/core";
import { useExpenseForm, useFairshare, useGroup } from "@fairshare/core/react";
import { colors, fontSize, fontWeight, radius, space, swatchAt } from "@fairshare/theme";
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
import { Avatar, Button, Card, Chip, Dropdown, Field, H1, H2, Input, Muted, s } from "./ui";

export function GroupScreen({ groupId, onBack }: { groupId: string; onBack: () => void }) {
  const { dispatch } = useFairshare();
  const { group, summary } = useGroup(groupId);
  const [newMember, setNewMember] = useState("");
  if (!group || !summary) return null;

  const money = (c: number) => formatCents(c, group.currency);
  const catColor = (c: string) => swatchAt(group.categories.indexOf(c));
  const nameOf = (id: string) => group.members.find((m) => m.id === id)?.name ?? "?";

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xxl * 2 }}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={onBack} hitSlop={12}>
          <Text
            style={{
              color: colors.primary,
              fontWeight: fontWeight.semibold,
              fontSize: fontSize.md,
            }}
          >
            ‹ Groups
          </Text>
        </Pressable>

        <View>
          <H1>{group.name}</H1>
          <Muted>
            {group.members.length} people · {group.expenses.length} expenses
          </Muted>
        </View>

        {/* Total */}
        <View
          style={{ backgroundColor: colors.primary, borderRadius: radius.lg, padding: space.lg }}
        >
          <Text style={{ color: colors.primarySoft, fontSize: fontSize.sm }}>Total spent</Text>
          <Text
            style={{
              color: colors.primaryText,
              fontSize: fontSize.xxl,
              fontWeight: fontWeight.bold,
            }}
          >
            {money(summary.totalCents)}
          </Text>
        </View>

        {/* Per person */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: space.md }}
        >
          {summary.members.map((m) => (
            <Card key={m.member.id} style={{ width: 170, gap: 2 }}>
              <View style={s.row}>
                <Avatar name={m.member.name} />
                <Muted>{m.member.name}</Muted>
              </View>
              <Text
                style={{
                  fontSize: fontSize.lg,
                  fontWeight: fontWeight.bold,
                  color: colors.text,
                  marginTop: space.xs,
                }}
              >
                {money(m.paidCents)}
              </Text>
              <Muted style={{ fontSize: fontSize.xs }}>paid · share {money(m.shareCents)}</Muted>
              <Text
                style={{
                  marginTop: space.xs,
                  fontWeight: fontWeight.semibold,
                  color:
                    m.balanceCents > 0
                      ? colors.positive
                      : m.balanceCents < 0
                        ? colors.negative
                        : colors.textMuted,
                }}
              >
                {m.balanceCents === 0
                  ? "settled"
                  : m.balanceCents > 0
                    ? `gets back ${money(m.balanceCents)}`
                    : `owes ${money(-m.balanceCents)}`}
              </Text>
            </Card>
          ))}
        </ScrollView>

        {/* Settle up */}
        <Card>
          <H2>Settle up</H2>
          {summary.settlements.length === 0 ? (
            <Muted>Everyone is square. 🎉</Muted>
          ) : (
            summary.settlements.map((st, i) => (
              <View key={i} style={[s.row, { justifyContent: "space-between" }]}>
                <Text style={{ color: colors.text, fontWeight: fontWeight.semibold }}>
                  {nameOf(st.from)} → {nameOf(st.to)}
                </Text>
                <Text style={{ color: colors.text, fontWeight: fontWeight.bold }}>
                  {money(st.amountCents)}
                </Text>
              </View>
            ))
          )}
        </Card>

        <AddExpense group={group} />

        {/* Categories */}
        <Card>
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <H2>Track categories</H2>
            <Switch
              value={group.trackCategories}
              onValueChange={(enabled) =>
                dispatch({ type: "setTrackCategories", groupId, enabled })
              }
              trackColor={{ true: colors.primary, false: colors.border }}
            />
          </View>
          {group.trackCategories &&
            summary.byCategory.map((c) => (
              <View key={c.category} style={{ gap: 4 }}>
                <View style={[s.row, { justifyContent: "space-between" }]}>
                  <Text style={{ color: colors.text }}>{c.category}</Text>
                  <Text style={{ color: colors.text }}>{money(c.totalCents)}</Text>
                </View>
                <View
                  style={{
                    height: 8,
                    backgroundColor: colors.surfaceAlt,
                    borderRadius: radius.pill,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      height: "100%",
                      width: `${(c.totalCents / summary.totalCents) * 100}%`,
                      backgroundColor: catColor(c.category),
                    }}
                  />
                </View>
              </View>
            ))}
        </Card>

        {/* Expenses */}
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
              style={[
                s.row,
                { paddingVertical: space.sm, borderTopWidth: 1, borderTopColor: colors.border },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: fontWeight.semibold }}>
                  {e.description}
                </Text>
                <View style={s.row}>
                  <Muted style={{ fontSize: fontSize.xs }}>
                    {nameOf(e.paidBy)} paid · split {e.splitAmong.length}
                  </Muted>
                  {e.category && (
                    <Text
                      style={{
                        backgroundColor: catColor(e.category),
                        color: "#fff",
                        fontSize: 11,
                        fontWeight: fontWeight.semibold,
                        paddingHorizontal: 8,
                        borderRadius: radius.pill,
                        overflow: "hidden",
                      }}
                    >
                      {e.category}
                    </Text>
                  )}
                </View>
              </View>
              <Text style={{ color: colors.text, fontWeight: fontWeight.bold }}>
                {money(e.amountCents)}
              </Text>
            </Pressable>
          ))}
          {group.expenses.length > 0 && (
            <Muted style={{ fontSize: fontSize.xs }}>Long-press an expense to delete it.</Muted>
          )}
        </Card>

        {/* People */}
        <Card>
          <H2>People</H2>
          {group.members.map((m) => (
            <View key={m.id} style={s.row}>
              <Avatar name={m.name} />
              <Text style={{ flex: 1, color: colors.text }}>{m.name}</Text>
              {canRemoveMember(group, m.id) && (
                <Pressable
                  onPress={() => dispatch({ type: "removeMember", groupId, memberId: m.id })}
                  hitSlop={8}
                >
                  <Text style={{ color: colors.textMuted, fontSize: 18 }}>×</Text>
                </Pressable>
              )}
            </View>
          ))}
          <View style={s.row}>
            <Input
              style={{ flex: 1, minWidth: 0 }}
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
          variant="danger"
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
        <View style={s.wrap}>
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
      <Text style={{ color: f.error ? colors.danger : colors.textMuted, fontSize: fontSize.xs }}>
        {f.error ?? (f.perPersonCents ? `≈ ${money(f.perPersonCents)} each` : " ")}
      </Text>
      <Button title="Add expense" variant="primary" disabled={!f.canSubmit} onPress={f.submit} />
    </Card>
  );
}
