import {
  balanceWord,
  categorySwatchIndex,
  formatMoney,
  rankCategories,
  type Id,
} from "@fairshare/core";
import { useFairshare, useGroup } from "@fairshare/core/react";
import { swatchAt } from "@fairshare/theme";
import { balanceTone, cn, row, text } from "@fairshare/theme/recipes";
import { ArrowLeftRight, ChevronLeft, Ellipsis, Plus, Trash2, Users } from "lucide-react-native";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { Avatar } from "#shared/components/Avatar";
import { Card } from "#shared/components/Card";
import { Chip } from "#shared/components/Chip";
import { Glass } from "#shared/components/Glass";
import { H2 } from "#shared/components/H2";
import { IconButton } from "#shared/components/IconButton";
import { Money } from "#shared/components/Money";
import { Muted } from "#shared/components/Muted";
import { Sheet } from "#shared/components/Sheet";
import { TransferRow } from "#shared/components/TransferRow";
import { useFloatingBar } from "#shared/hooks/useFloatingBar";
import { usePalette } from "#shared/hooks/usePalette";
import type { GroupIntent } from "#shared/types";
import { AddExpense } from "../components/AddExpense";
import { AvatarStack } from "../components/AvatarStack";
import { CategoryTile } from "../components/CategoryTile";
import { People } from "../components/People";

type SheetKind = "add" | "settle" | "options" | "people";
const SHEET_TITLE: Record<SheetKind, string> = {
  add: "Add expense",
  settle: "Settle up",
  options: "Group options",
  people: "People",
};

const pill = "rounded-full px-3 py-1.5";
const TONE = { positive: "text-positive", negative: "text-negative", settled: "text-fg-muted" };

export interface GroupPageProps {
  groupId: string;
  intent?: GroupIntent;
  onBack: () => void;
}

export function GroupPage({ groupId, intent, onBack }: GroupPageProps) {
  const { dispatch } = useFairshare();
  const { group, summary } = useGroup(groupId);
  const palette = usePalette();
  const bar = useFloatingBar();
  const [sheetContent, setSheetContent] = useState<SheetKind>(intent ?? "add");
  const [open, setOpen] = useState(intent !== undefined);
  if (!group || !summary) return null;

  const show = (kind: SheetKind) => {
    setSheetContent(kind);
    setOpen(true);
  };
  const cur = group.currency;
  const categorySwatch = (c: string) => swatchAt(categorySwatchIndex(group, c));
  const nameOf = (id: Id) => group.members.find((m) => m.id === id)?.name ?? "?";
  const who = (id: Id, subject = true) =>
    id === group.meId ? (subject ? "You" : "you") : nameOf(id);
  const mine = summary.members.find((m) => m.member.id === group.meId);
  const setMe = (memberId: Id) => dispatch({ type: "setMe", groupId, memberId });
  const expenseCount = group.expenses.filter((e) => e.kind !== "settlement").length;
  const categories = rankCategories(summary).filter((c) => c.totalCents > 0);
  const manyMembers = summary.members.length > 3;

  const memberCards = summary.members.map((m) => {
    const tone = balanceTone(m.balanceCents);
    const word = balanceWord(m.balanceCents, m.member.id === group.meId);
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
        <View className="flex-row items-center justify-between">
          <IconButton icon={ChevronLeft} label="Back to home" onPress={onBack} />
          <AvatarStack members={group.members} />
          <IconButton icon={Ellipsis} label="Group options" onPress={() => show("options")} />
        </View>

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
            <View>
              {categories.map((c, i) => {
                const share = `${c.tiny ? "less than 1" : c.percent} percent`;
                return (
                  <View
                    key={c.category}
                    accessible
                    accessibilityLabel={`${c.category}, ${share}, ${formatMoney(c.totalCents, cur)}`}
                    className={cn(
                      "flex-row items-center gap-3 py-2.5",
                      i > 0 && "border-t border-glass-divider",
                    )}
                  >
                    <CategoryTile category={c.category} />
                    <View className="flex-1 gap-[7px]">
                      <View className="flex-row items-baseline justify-between gap-3">
                        <Text className="flex-1" numberOfLines={1}>
                          <Text className="text-[15px] font-semibold text-fg">{c.category}</Text>
                          <Text className="text-[13px] font-medium text-fg-muted">
                            {" "}
                            · {c.tiny ? "<1" : c.percent}%
                          </Text>
                        </Text>
                        <Money
                          cents={c.totalCents}
                          currency={cur}
                          className="text-[15px] font-bold text-fg"
                        />
                      </View>
                      <View
                        importantForAccessibility="no-hide-descendants"
                        accessibilityElementsHidden
                        className="h-1.5 rounded-full bg-fg/8"
                      >
                        <View
                          className="h-full rounded-full"
                          style={{
                            width: `${c.barRatio * 100}%`,
                            backgroundColor: categorySwatch(c.category),
                          }}
                        />
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </Glass>
        )}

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
                <CategoryTile category={e.category}>
                  {settlement ? (
                    <ArrowLeftRight size={18} strokeWidth={2.6} color={palette.positive} />
                  ) : undefined}
                </CategoryTile>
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

      <Sheet open={open} title={SHEET_TITLE[sheetContent]} onClose={() => setOpen(false)}>
        {sheetContent === "add" && <AddExpense group={group} onAdded={() => setOpen(false)} />}

        {sheetContent === "settle" &&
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

        {sheetContent === "options" && (
          <View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSheetContent("people")}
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

        {sheetContent === "people" && <People group={group} />}
      </Sheet>
    </View>
  );
}
