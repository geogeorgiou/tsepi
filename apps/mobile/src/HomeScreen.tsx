import { balanceWord, CURRENCIES, overviewStatusLabel } from "@fairshare/core";
import { useFairshare, useOverview } from "@fairshare/core/react";
import { swatchAt } from "@fairshare/theme";
import { balance, balanceTone, brandMark, cn, row, text } from "@fairshare/theme/recipes";
import { ArrowLeftRight, Plus, UserPlus } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import type { GroupIntent } from "./GroupScreen";
import { ActivityRow } from "./rows";
import {
  ActionButton,
  Button,
  Card,
  Chip,
  Dropdown,
  Field,
  Glass,
  H2,
  Input,
  Money,
  Muted,
  Sheet,
  useFloatingBar,
} from "./ui";

const STATUS = {
  owed: {
    pill: "border border-positive bg-positive-soft",
    tone: "text-positive",
  },
  owes: { pill: "border border-glass-border", tone: "text-negative" },
  settled: { pill: "border border-glass-border", tone: "text-fg-muted" },
} as const;

const SHEET_TITLE = {
  new: "New group",
  add: "Add to which group?",
  settle: "Settle which group?",
} as const;

export function HomeScreen({
  onOpen,
}: {
  onOpen: (groupId: string, intent?: GroupIntent) => void;
}) {
  const { state, ready } = useFairshare();
  const overview = useOverview({ activityLimit: 3 });
  const { contentPadding } = useFloatingBar();
  // Kept apart from `open` so the sheet keeps its content while it slides away.
  const [sheet, setSheet] = useState<"new" | GroupIntent>("new");
  const [open, setOpen] = useState(false);
  const show = (kind: "new" | GroupIntent) => {
    setSheet(kind);
    setOpen(true);
  };

  if (!ready) return null;
  const empty = state.groups.length === 0;
  const status = STATUS[overview.net.status];
  const mark = brandMark();

  /** Add / Settle: straight into the only group, else ask which one. */
  const quick = (intent: GroupIntent) => {
    const only = overview.groups.length === 1 ? overview.groups[0] : undefined;
    if (only) onOpen(only.id, intent);
    else show(intent);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerClassName="gap-6 px-5 pt-4"
        contentContainerStyle={{ paddingBottom: contentPadding }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Search and profile buttons stay hidden until those features exist. */}
        <View className="min-h-11 flex-row items-center gap-2.5">
          <View className={mark.root({ class: "size-9" })}>
            <Text className={mark.label({ class: "font-extrabold" })}>⅓</Text>
          </View>
          <Text className="text-lg font-bold tracking-tight text-fg">Fairshare</Text>
        </View>

        {empty ? (
          <Card>
            <H2>Start your first group</H2>
            <Muted>Add the people you share costs with, then log what anyone pays.</Muted>
            <NewGroupForm onCreated={(id) => onOpen(id)} />
          </Card>
        ) : (
          <>
            <View className="items-center gap-1.5 pt-3">
              <Text className={text({ variant: "label" })}>
                Net across {overview.net.groupCount} group
                {overview.net.groupCount === 1 ? "" : "s"}
              </Text>
              <Money cents={overview.net.cents} signed hero />
              <View className={cn("mt-2 rounded-full px-3.5 py-1.5", status.pill)}>
                <Text className={cn("text-sm font-semibold", status.tone)}>
                  {overviewStatusLabel(overview.net.status)}
                </Text>
              </View>
              {overview.net.groupCount === 0 && (
                <Muted className="mt-1 text-center">
                  Open a group and pick who you are to see your balance here.
                </Muted>
              )}
            </View>

            <View className="flex-row justify-around">
              <ActionButton icon={Plus} label="Add" onPress={() => quick("add")} />
              <ActionButton icon={ArrowLeftRight} label="Settle" onPress={() => quick("settle")} />
              <ActionButton icon={UserPlus} label="New group" onPress={() => show("new")} />
            </View>

            <View className="gap-3">
              <H2>Groups</H2>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="-mx-5"
                contentContainerClassName="gap-3 px-5"
              >
                {overview.groups.map((g) => (
                  <Pressable
                    key={g.id}
                    onPress={() => onOpen(g.id)}
                    accessibilityRole="button"
                    className="active:opacity-85"
                  >
                    <Glass className="h-37 w-39 justify-between p-3.5">
                      <View
                        className="size-9 items-center justify-center rounded-md"
                        style={{ backgroundColor: swatchAt(g.swatchIndex) }}
                      >
                        <Text className="text-sm font-bold text-on-swatch">{g.initials}</Text>
                      </View>
                      <View className="gap-0.5">
                        <Text className={text({ variant: "strong" })} numberOfLines={1}>
                          {g.name}
                        </Text>
                        <Text className={text({ variant: "caption" })} numberOfLines={1}>
                          {g.memberCount} people ·{" "}
                          <Money cents={g.totalCents} currency={g.currency} />
                        </Text>
                        {g.myBalanceCents === null ? (
                          <Text className="mt-1 text-sm font-semibold text-primary">
                            Pick who you are
                          </Text>
                        ) : (
                          <View>
                            <Text
                              className={balance({
                                tone: balanceTone(g.myBalanceCents),
                                class: "font-bold",
                              })}
                              numberOfLines={1}
                            >
                              <Money cents={g.myBalanceCents} currency={g.currency} signed />
                            </Text>
                            <Text
                              className={balance({
                                tone: balanceTone(g.myBalanceCents),
                                class: "mt-0 text-xs font-medium",
                              })}
                            >
                              {balanceWord(g.myBalanceCents, true)}
                            </Text>
                          </View>
                        )}
                      </View>
                    </Glass>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {overview.activity.length > 0 && (
              <View className="gap-3">
                <H2>Recent activity</H2>
                <Glass className="px-4 py-1.5">
                  {overview.activity.map((a, i) => (
                    <ActivityRow
                      key={a.id}
                      item={a}
                      first={i === 0}
                      onPress={() => onOpen(a.groupId)}
                    />
                  ))}
                </Glass>
              </View>
            )}
          </>
        )}
      </ScrollView>

      <Sheet open={open} title={SHEET_TITLE[sheet]} onClose={() => setOpen(false)}>
        {sheet === "new" ? (
          <NewGroupForm
            onCreated={(id) => {
              setOpen(false);
              onOpen(id);
            }}
          />
        ) : (
          <View>
            {overview.groups.map((g, i) => (
              <Pressable
                key={g.id}
                accessibilityRole="button"
                onPress={() => {
                  setOpen(false);
                  onOpen(g.id, sheet);
                }}
                className={cn(
                  "min-h-14 flex-row items-center gap-3 py-2.5 active:opacity-80",
                  i > 0 && "border-t border-glass-divider",
                )}
              >
                <View
                  className="size-9 items-center justify-center rounded-md"
                  style={{ backgroundColor: swatchAt(g.swatchIndex) }}
                >
                  <Text className="text-sm font-bold text-on-swatch">{g.initials}</Text>
                </View>
                <Text className={text({ variant: "strong", class: "flex-1" })}>{g.name}</Text>
                {g.myBalanceCents !== null && (
                  <View className="items-end">
                    <Text
                      className={balance({ tone: balanceTone(g.myBalanceCents), class: "mt-0" })}
                    >
                      <Money cents={g.myBalanceCents} currency={g.currency} signed />
                    </Text>
                    <Text
                      className={balance({
                        tone: balanceTone(g.myBalanceCents),
                        class: "mt-0 text-xs font-medium",
                      })}
                    >
                      {balanceWord(g.myBalanceCents, true)}
                    </Text>
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </Sheet>
    </KeyboardAvoidingView>
  );
}

/** Name, people, which one is me, currency. Calls `onCreated` with the new group's id. */
function NewGroupForm({ onCreated }: { onCreated: (id: string) => void }) {
  const { createGroup } = useFairshare();
  const [name, setName] = useState("");
  const [people, setPeople] = useState("");
  const [me, setMe] = useState(0);
  const [currency, setCurrency] = useState<(typeof CURRENCIES)[number]>("EUR");

  const names = people
    .split(/[,\n]/)
    .map((n) => n.trim())
    .filter(Boolean);
  const meIndex = Math.min(me, names.length - 1);

  return (
    <View className="gap-3">
      <Field label="Group name">
        <Input value={name} onChangeText={setName} placeholder="Lisbon trip" />
      </Field>
      <Field label="People (comma separated)">
        <Input
          value={people}
          onChangeText={setPeople}
          placeholder="Ana, Ben, Cleo"
          autoCapitalize="words"
        />
      </Field>
      {names.length > 0 && (
        <Field label="Which one is you?">
          <View className={row({ wrap: true })}>
            {names.map((n, i) => (
              <Chip key={i} label={n} selected={i === meIndex} onPress={() => setMe(i)} />
            ))}
          </View>
        </Field>
      )}
      <Field label="Currency">
        <Dropdown value={currency} options={CURRENCIES} onChange={setCurrency} />
      </Field>
      <Button
        title="Create group"
        intent="primary"
        disabled={!name.trim()}
        onPress={() => {
          onCreated(createGroup(name, names, currency, names.length ? meIndex : undefined));
          setName("");
          setPeople("");
          setMe(0);
        }}
      />
    </View>
  );
}
