import { CURRENCIES } from "@fairshare/core";
import { useFairshare, useOverview } from "@fairshare/core/react";
import { swatchAt } from "@fairshare/theme";
import { balance, balanceTone, brandMark, cn, row, text } from "@fairshare/theme/recipes";
import { Users } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import {
  ActionButton,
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

const STATUS = {
  owed: { label: "You're owed overall", pill: "bg-positive-soft", tone: "text-positive" },
  owes: { label: "You owe overall", pill: "border border-glass-border", tone: "text-negative" },
  settled: { label: "All settled", pill: "border border-glass-border", tone: "text-fg-muted" },
} as const;

export function HomeScreen({ onOpen }: { onOpen: (id: string) => void }) {
  const { state, ready, createGroup } = useFairshare();
  const overview = useOverview({ activityLimit: 3 });
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [people, setPeople] = useState("");
  const [me, setMe] = useState(0);
  const [currency, setCurrency] = useState<(typeof CURRENCIES)[number]>("EUR");

  if (!ready) return null;
  const names = people
    .split(/[,\n]/)
    .map((n) => n.trim())
    .filter(Boolean);
  const meIndex = Math.min(me, names.length - 1);
  const showForm = creating || state.groups.length === 0;
  const mark = brandMark();
  const status = STATUS[overview.net.status];

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerClassName="gap-6 p-5 pb-16" keyboardShouldPersistTaps="handled">
        <View className={row()}>
          <View className={mark.root()}>
            <Text className={mark.label()}>⅓</Text>
          </View>
          <H1>Fairshare</H1>
        </View>

        {state.groups.length > 0 && (
          <View className="items-center gap-1.5">
            <Text className={text({ variant: "label" })}>
              Net across {overview.net.groupCount} group{overview.net.groupCount === 1 ? "" : "s"}
            </Text>
            <Money cents={overview.net.cents} signed hero />
            <View className={cn("mt-2 rounded-full px-3.5 py-1.5", status.pill)}>
              <Text className={cn("text-sm font-semibold", status.tone)}>{status.label}</Text>
            </View>
          </View>
        )}

        {!showForm && (
          <View className="flex-row justify-center">
            <ActionButton icon={Users} label="New group" onPress={() => setCreating(true)} />
          </View>
        )}

        {showForm && (
          <Card>
            <H2>New group</H2>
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
            <View className={row()}>
              <Button
                title="Create group"
                intent="primary"
                disabled={!name.trim()}
                onPress={() => {
                  const id = createGroup(name, names, currency, names.length ? meIndex : undefined);
                  setName("");
                  setPeople("");
                  setMe(0);
                  setCreating(false);
                  onOpen(id);
                }}
              />
              {state.groups.length > 0 && (
                <Button title="Cancel" intent="ghost" onPress={() => setCreating(false)} />
              )}
            </View>
          </Card>
        )}

        {overview.groups.length > 0 && (
          <View className="gap-3">
            <H2>Groups</H2>
            {overview.groups.map((g) => (
              <Pressable
                key={g.id}
                onPress={() => onOpen(g.id)}
                accessibilityRole="button"
                className="active:opacity-85"
              >
                <Glass className="flex-row items-center gap-3 p-4">
                  <View
                    className="size-10 items-center justify-center rounded-md"
                    style={{ backgroundColor: swatchAt(g.swatchIndex) }}
                  >
                    <Text className="text-sm font-bold text-on-swatch">{g.initials}</Text>
                  </View>
                  <View className="flex-1 gap-0.5">
                    <Text className={text({ variant: "strong" })}>{g.name}</Text>
                    <Muted className="text-xs">
                      {g.memberCount} people · <Money cents={g.totalCents} currency={g.currency} />
                    </Muted>
                  </View>
                  {g.myBalanceCents === null ? (
                    <Text className="text-xs font-semibold text-primary">Pick who you are</Text>
                  ) : (
                    <Text
                      className={balance({ tone: balanceTone(g.myBalanceCents), class: "mt-0" })}
                    >
                      <Money cents={g.myBalanceCents} currency={g.currency} signed />
                    </Text>
                  )}
                </Glass>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
