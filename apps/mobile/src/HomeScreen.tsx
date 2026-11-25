import { CURRENCIES, formatCents, summarizeGroup } from "@fairshare/core";
import { useFairshare } from "@fairshare/core/react";
import { brandMark, row, text } from "@fairshare/theme/recipes";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Button, Card, Chip, Dropdown, Field, H1, H2, Input, Muted } from "./ui";

export function HomeScreen({ onOpen }: { onOpen: (id: string) => void }) {
  const { state, ready, createGroup } = useFairshare();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [people, setPeople] = useState("");
  const [currency, setCurrency] = useState<(typeof CURRENCIES)[number]>("EUR");

  if (!ready) return null;
  const names = people
    .split(/[,\n]/)
    .map((n) => n.trim())
    .filter(Boolean);
  const showForm = creating || state.groups.length === 0;
  const mark = brandMark();

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerClassName="gap-4 p-4" keyboardShouldPersistTaps="handled">
        <View className={row({ between: true })}>
          <View className={row()}>
            <View className={mark.root()}>
              <Text className={mark.label()}>⅓</Text>
            </View>
            <H1>Fairshare</H1>
          </View>
          {!showForm && <Button title="+ New" intent="primary" onPress={() => setCreating(true)} />}
        </View>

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
              <View className={row({ wrap: true })}>
                {names.map((n, i) => (
                  <Chip key={i} label={n} />
                ))}
              </View>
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
                  const id = createGroup(name, names, currency);
                  setName("");
                  setPeople("");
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

        {state.groups.map((g) => (
          <Pressable key={g.id} onPress={() => onOpen(g.id)} className="active:opacity-85">
            <Card className="flex-row items-center">
              <View className="flex-1 gap-0.5">
                <Text className={text({ variant: "strong", class: "text-lg" })}>{g.name}</Text>
                <Muted>
                  {g.members.length} people · {g.expenses.length} expenses
                </Muted>
              </View>
              <Text className="text-lg font-bold text-primary">
                {formatCents(summarizeGroup(g).totalCents, g.currency)}
              </Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
