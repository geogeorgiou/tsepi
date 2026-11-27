import { canRemoveMember, type Group, type Id } from "@fairshare/core";
import { useExpenseForm, useFairshare, useGroup } from "@fairshare/core/react";
import { swatchAt } from "@fairshare/theme";
import { balanceTone, cn, row, text } from "@fairshare/theme/recipes";
import {
  ArrowLeftRight,
  ChevronLeft,
  Ellipsis,
  Plus,
  Receipt,
  Trash2,
  Users,
  X,
} from "lucide-react-native";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { TransferRow } from "./rows";
import {
  Avatar,
  Button,
  Card,
  Chip,
  Dropdown,
  Field,
  Glass,
  H2,
  IconButton,
  Input,
  Money,
  Muted,
  Sheet,
  useFloatingBar,
  usePalette,
} from "./ui";

/** What a group opens straight into, when it's opened from a home quick action. */
export type GroupIntent = "add" | "settle";

type SheetKind = "add" | "settle" | "options" | "people";
const SHEET_TITLE: Record<SheetKind, string> = {
  add: "Add expense",
  settle: "Settle up",
  options: "Group options",
  people: "People",
};

const pill = "rounded-full px-3 py-1.5";
const TONE = { positive: "text-positive", negative: "text-negative", settled: "text-fg-muted" };

export function GroupScreen({
  groupId,
  intent,
  onBack,
}: {
  groupId: string;
  /** Open straight into the add-expense or Settle up sheet (home quick actions). */
  intent?: GroupIntent;
  onBack: () => void;
}) {
  const { dispatch } = useFairshare();
  const { group, summary } = useGroup(groupId);
  const palette = usePalette();
  const bar = useFloatingBar();
  // Kept apart from `open` so the sheet keeps its content while it slides away.
  const [sheet, setSheet] = useState<SheetKind>(intent ?? "add");
  const [open, setOpen] = useState(intent !== undefined);
  if (!group || !summary) return null;

  const show = (kind: SheetKind) => {
    setSheet(kind);
    setOpen(true);
  };
  const cur = group.currency;
  const catColor = (c: string) => swatchAt(group.categories.indexOf(c));
  const nameOf = (id: Id) => group.members.find((m) => m.id === id)?.name ?? "?";
  /** "You" for me, the name for anyone else. Lower-case when it isn't the subject. */
  const who = (id: Id, subject = true) =>
    id === group.meId ? (subject ? "You" : "you") : nameOf(id);
  const mine = summary.members.find((m) => m.member.id === group.meId);
  const setMe = (memberId: Id) => dispatch({ type: "setMe", groupId, memberId });
  const expenseCount = group.expenses.filter((e) => e.kind !== "settlement").length;
  const categories = summary.byCategory.filter((c) => c.totalCents > 0);
  const manyMembers = summary.members.length > 3;

  const memberCards = summary.members.map((m) => {
    const isMe = m.member.id === group.meId;
    const tone = balanceTone(m.balanceCents);
    const word =
      m.balanceCents === 0
        ? "settled"
        : m.balanceCents > 0
          ? isMe
            ? "get back"
            : "gets back"
          : isMe
            ? "owe"
            : "owes";
    return (
      <Glass
        key={m.member.id}
        radius="lg"
        className={cn("gap-1.5 p-3", manyMembers ? "w-28" : "flex-1")}
      >
        <Avatar name={m.member.name} className="size-7" />
        <Text className="text-sm font-semibold text-fg" numberOfLines={1}>
          {who(m.member.id)}
        </Text>
        <Text className={text({ variant: "caption" })} numberOfLines={1}>
          paid <Money cents={m.paidCents} currency={cur} />
        </Text>
        <View>
          <Money
            cents={m.balanceCents}
            currency={cur}
            signed
            className={cn("text-sm font-bold", TONE[tone])}
          />
          <Text className={cn("text-xs font-medium", TONE[tone])}>{word}</Text>
        </View>
      </Glass>
    );
  });

  return (
    <View className="flex-1">
      <ScrollView
        contentContainerClassName="gap-4 px-5 pt-4"
        contentContainerStyle={{ paddingBottom: bar.contentPadding }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Top bar */}
        <View className="flex-row items-center justify-between">
          <IconButton icon={ChevronLeft} label="Back to home" onPress={onBack} />
          <View
            className="flex-row"
            accessible
            accessibilityLabel={`${group.members.length} people`}
          >
            {group.members.slice(0, 4).map((m, i) => (
              <Avatar
                key={m.id}
                name={m.name}
                className={cn("size-8 border-2 border-canvas", i > 0 && "-ml-2.5")}
              />
            ))}
            {group.members.length > 4 && (
              <View className="-ml-2.5 size-8 items-center justify-center rounded-full border-2 border-canvas bg-surface-alt">
                <Text className="text-xs font-bold text-fg">+{group.members.length - 4}</Text>
              </View>
            )}
          </View>
          <IconButton icon={Ellipsis} label="Group options" onPress={() => show("options")} />
        </View>

        {/* Hero */}
        <View className="gap-1 px-1 pt-2 pb-1">
          <Text className={text({ variant: "label" })}>
            {group.name} · {expenseCount} expense{expenseCount === 1 ? "" : "s"}
          </Text>
          <Money cents={summary.totalCents} currency={cur} hero size={48} />
          {mine && (
            <View className={row({ wrap: true, class: "mt-2.5" })}>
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
              <View className={cn(pill, "border border-glass-border bg-glass")}>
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

        {/* Member balances: three across, sideways scroll past three */}
        {manyMembers ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="-mx-5"
            contentContainerClassName="gap-2.5 px-5"
          >
            {memberCards}
          </ScrollView>
        ) : (
          summary.members.length > 0 && <View className="flex-row gap-2.5">{memberCards}</View>
        )}

        {group.trackCategories && categories.length > 0 && (
          <Glass className="gap-3 p-4">
            <View className={row({ between: true })}>
              <H2>Where it went</H2>
              <Text className={text({ variant: "caption" })}>
                {categories.length} categor{categories.length === 1 ? "y" : "ies"}
              </Text>
            </View>
            <View className="h-2.5 flex-row gap-1">
              {categories.map((c) => (
                <View
                  key={c.category}
                  className="h-full rounded-full"
                  style={{ flex: c.totalCents, backgroundColor: catColor(c.category) }}
                />
              ))}
            </View>
            <View className="flex-row flex-wrap gap-y-2">
              {categories.map((c, i) => (
                <View
                  key={c.category}
                  className={cn("w-1/2 flex-row items-center gap-2", i % 2 === 0 && "pr-4")}
                >
                  <View
                    className="size-2 rounded-full"
                    style={{ backgroundColor: catColor(c.category) }}
                  />
                  <Text className="flex-1 text-sm text-fg" numberOfLines={1}>
                    {c.category}
                  </Text>
                  <Money
                    cents={c.totalCents}
                    currency={cur}
                    className="text-sm font-semibold text-fg"
                  />
                </View>
              ))}
            </View>
          </Glass>
        )}

        {/* Expenses */}
        <Glass className="px-4 py-1">
          {group.expenses.length === 0 && (
            <Muted className="py-4">Nothing yet. Tap Add expense to log the first one.</Muted>
          )}
          {group.expenses.map((e, i) => {
            const settlement = e.kind === "settlement";
            const title = settlement
              ? `${who(e.paidBy)} paid ${who(e.splitAmong[0] ?? "", false)}`
              : e.description;
            return (
              <Pressable
                key={e.id}
                accessibilityHint="Long-press to delete"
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
                className={cn(
                  "flex-row items-center gap-3 py-3 active:opacity-80",
                  i > 0 && "border-t border-glass-divider",
                )}
              >
                {settlement ? (
                  <View className="size-10 items-center justify-center rounded-md bg-positive-soft">
                    <ArrowLeftRight size={18} strokeWidth={2.6} color={palette.positive} />
                  </View>
                ) : e.category ? (
                  <View
                    className="size-10 items-center justify-center rounded-md"
                    style={{ backgroundColor: catColor(e.category) }}
                  >
                    <Text className="text-xs font-bold text-on-swatch">
                      {e.category.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                ) : (
                  <View className="size-10 items-center justify-center rounded-md bg-primary-soft">
                    <Receipt size={18} strokeWidth={2.6} color={palette.primary} />
                  </View>
                )}
                <View className="flex-1 gap-0.5">
                  <Text className={text({ variant: "strong" })} numberOfLines={1}>
                    {title}
                  </Text>
                  <Text className={text({ variant: "caption" })} numberOfLines={1}>
                    {settlement
                      ? "Settlement"
                      : `${who(e.paidBy)} paid · split ${e.splitAmong.length}`}
                  </Text>
                </View>
                <Money cents={e.amountCents} currency={cur} className="text-md font-bold text-fg" />
              </Pressable>
            );
          })}
        </Glass>
        {group.expenses.length > 0 && (
          <Text className={text({ variant: "caption", class: "-mt-2 px-1" })}>
            Long-press an expense to delete it.
          </Text>
        )}
      </ScrollView>

      {/* Floating actions */}
      <View className="absolute right-5 left-5 flex-row gap-2.5" style={{ bottom: bar.bottom }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => show("settle")}
          className="flex-1 active:opacity-85"
        >
          <Glass strong radius="full" className="h-14 flex-row items-center justify-center gap-2">
            <ArrowLeftRight size={20} strokeWidth={2.4} color={palette.fg} />
            <Text className="text-md font-semibold text-fg">Settle up</Text>
          </Glass>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => show("add")}
          className="h-14 flex-1 flex-row items-center justify-center gap-2 rounded-full bg-primary active:opacity-85"
        >
          <Plus size={20} strokeWidth={2.6} color={palette.onPrimary} />
          <Text className="text-md font-bold text-on-primary">Add expense</Text>
        </Pressable>
      </View>

      <Sheet open={open} title={SHEET_TITLE[sheet]} onClose={() => setOpen(false)}>
        {sheet === "add" && <AddExpense group={group} onAdded={() => setOpen(false)} />}

        {sheet === "settle" &&
          (summary.settlements.length === 0 ? (
            <Muted>Everyone is square.</Muted>
          ) : (
            <View>
              {summary.settlements.map((s, i) => {
                const toMe = s.to === group.meId;
                const fromMe = s.from === group.meId;
                const phrase = `${who(s.from)} ${fromMe ? "pay" : "pays"} ${who(s.to, false)}`;
                return (
                  <TransferRow
                    key={`${s.from}-${s.to}`}
                    first={i === 0}
                    avatar={nameOf(fromMe ? s.to : s.from)}
                    label={phrase}
                    title={
                      <>
                        {phrase}{" "}
                        <Money
                          cents={s.amountCents}
                          currency={cur}
                          className={cn(
                            "font-bold",
                            toMe && "text-positive",
                            fromMe && "text-negative",
                          )}
                        />
                      </>
                    }
                    onMarkPaid={() =>
                      dispatch({
                        type: "recordSettlement",
                        groupId,
                        from: s.from,
                        to: s.to,
                        amountCents: s.amountCents,
                      })
                    }
                  />
                );
              })}
            </View>
          ))}

        {sheet === "options" && (
          <View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSheet("people")}
              className="min-h-14 flex-row items-center gap-3 active:opacity-80"
            >
              <Users size={20} strokeWidth={2.4} color={palette.fg} />
              <Text className={text({ variant: "strong", class: "flex-1" })}>People</Text>
              <Muted>{group.members.length}</Muted>
            </Pressable>
            <View className="min-h-14 flex-row items-center gap-3 border-t border-glass-divider">
              <Text className={text({ variant: "strong", class: "flex-1" })}>Track categories</Text>
              <Switch
                accessibilityLabel="Track categories"
                value={group.trackCategories}
                onValueChange={(enabled) =>
                  dispatch({ type: "setTrackCategories", groupId, enabled })
                }
                trackColorOnClassName="accent-primary"
                trackColorOffClassName="accent-border"
              />
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                Alert.alert(`Delete "${group.name}"?`, "This can't be undone.", [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => {
                      setOpen(false);
                      dispatch({ type: "deleteGroup", groupId });
                      onBack();
                    },
                  },
                ])
              }
              className="min-h-14 flex-row items-center gap-3 border-t border-glass-divider active:opacity-80"
            >
              <Trash2 size={20} strokeWidth={2.4} color={palette.danger} />
              <Text className="flex-1 text-md font-semibold text-danger">Delete group</Text>
            </Pressable>
          </View>
        )}

        {sheet === "people" && <People group={group} />}
      </Sheet>
    </View>
  );
}

function People({ group }: { group: Group }) {
  const { dispatch } = useFairshare();
  const palette = usePalette();
  const [newMember, setNewMember] = useState("");
  const groupId = group.id;

  return (
    <View className="gap-1">
      {group.members.map((m) => (
        <View key={m.id} className="min-h-11 flex-row items-center gap-2">
          <Avatar name={m.name} className="size-8" />
          <Text className={text({ class: "flex-1" })}>{m.name}</Text>
          {m.id === group.meId ? (
            <Text className="px-2 text-sm font-semibold text-primary">You</Text>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${m.name} is me`}
              onPress={() => dispatch({ type: "setMe", groupId, memberId: m.id })}
              className="min-h-11 justify-center px-2"
            >
              <Text className="text-sm font-semibold text-primary">That's me</Text>
            </Pressable>
          )}
          {canRemoveMember(group, m.id) && (
            <Pressable
              onPress={() => dispatch({ type: "removeMember", groupId, memberId: m.id })}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${m.name}`}
              className="size-11 items-center justify-center"
            >
              <X size={18} strokeWidth={2.4} color={palette.fgMuted} />
            </Pressable>
          )}
        </View>
      ))}
      <View className={row({ class: "mt-2" })}>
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
    </View>
  );
}

function AddExpense({ group, onAdded }: { group: Group; onAdded: () => void }) {
  // Same hook the web form uses — only the rendering differs.
  const f = useExpenseForm(group);
  const memberIds = group.members.map((m) => m.id);

  return (
    <View className="gap-3">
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
      <Button
        title="Add expense"
        intent="primary"
        disabled={!f.canSubmit}
        onPress={() => {
          if (f.submit()) onAdded();
        }}
      />
    </View>
  );
}
