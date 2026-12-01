import { type Id } from "@tsepi/core";
import { useTsepiActions, useGroup } from "@tsepi/core/react";
import { cn, text } from "@tsepi/theme/recipes";
import { ArrowLeftRight, Plus, Trash2, Users } from "lucide-react-native";
import { useState } from "react";
import { Alert, FlatList, Pressable, Switch, Text, View } from "react-native";
import { Glass } from "#shared/components/Glass";
import { Money } from "#shared/components/Money";
import { Muted } from "#shared/components/Muted";
import { Sheet } from "#shared/components/Sheet";
import { TransferRow } from "#shared/components/TransferRow";
import { useFloatingBar } from "#shared/hooks/useFloatingBar";
import { usePalette } from "#shared/hooks/usePalette";
import type { GroupIntent } from "#shared/types";
import { listSurface } from "#shared/utils/listSurface";
import { AddExpense } from "../components/AddExpense";
import { ExpenseRow } from "../components/ExpenseRow";
import { GroupHeader } from "../components/GroupHeader";
import { People } from "../components/People";

type SheetKind = "add" | "settle" | "options" | "people";

const SHEET_TITLE: Record<SheetKind, string> = {
  add: "Add expense",
  settle: "Settle up",
  options: "Group options",
  people: "People",
};

export interface GroupPageProps {
  groupId: string;
  intent?: GroupIntent;
  onBack: () => void;
}

export function GroupPage({ groupId, intent, onBack }: GroupPageProps) {
  const actions = useTsepiActions();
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
  const nameOf = (id: Id) => group.members.find((m) => m.id === id)?.name ?? "?";
  const who = (id: Id, subject = true) =>
    id === group.meId ? (subject ? "You" : "you") : nameOf(id);
  const expenseTotal = group.expenses.length;

  return (
    <View className="flex-1">
      <FlatList
        data={group.expenses}
        keyExtractor={(e) => e.id}
        renderItem={({ item, index }) => (
          <View className={listSurface(index, expenseTotal)}>
            <ExpenseRow
              expense={item}
              currency={cur}
              first={index === 0}
              who={who}
              onDelete={() => actions.deleteExpense(groupId, item.id)}
            />
          </View>
        )}
        contentContainerClassName="px-5 pt-4"
        contentContainerStyle={{ paddingBottom: bar.contentPadding }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <GroupHeader
            group={group}
            summary={summary}
            who={who}
            onBack={onBack}
            onOptions={() => show("options")}
          />
        }
        ListEmptyComponent={
          <View className={listSurface(0, 1)}>
            <Muted className="py-4">Nothing yet. Tap Add expense to log the first one.</Muted>
          </View>
        }
        ListFooterComponent={
          expenseTotal > 0 ? (
            <Text className={text({ variant: "caption", class: "mt-2 px-1" })}>
              Long-press an expense to delete it.
            </Text>
          ) : undefined
        }
      />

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
                    onMarkPaid={() => {
                      const groupIsNowSquare = actions.recordSettlement(groupId, s);
                      if (groupIsNowSquare) setOpen(false);
                    }}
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
                onValueChange={(enabled) => actions.setTrackCategories(groupId, enabled)}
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
                      actions.deleteGroup(groupId);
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
