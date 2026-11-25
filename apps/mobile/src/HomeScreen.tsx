import { CURRENCIES, formatCents, summarizeGroup } from "@fairshare/core";
import { useFairshare } from "@fairshare/core/react";
import { colors, fontSize, fontWeight, radius, space } from "@fairshare/theme";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Button, Card, Chip, Dropdown, Field, H1, H2, Input, Muted, s } from "./ui";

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

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ padding: space.lg, gap: space.lg }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[s.row, { justifyContent: "space-between" }]}>
          <View style={s.row}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: radius.md,
                backgroundColor: colors.primary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: colors.primaryText, fontWeight: fontWeight.bold }}>⅓</Text>
            </View>
            <H1>Fairshare</H1>
          </View>
          {!showForm && (
            <Button title="+ New" variant="primary" onPress={() => setCreating(true)} />
          )}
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
              <View style={s.wrap}>
                {names.map((n, i) => (
                  <Chip key={i} label={n} />
                ))}
              </View>
            )}
            <Field label="Currency">
              <Dropdown value={currency} options={CURRENCIES} onChange={setCurrency} />
            </Field>
            <View style={s.row}>
              <Button
                title="Create group"
                variant="primary"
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
                <Button title="Cancel" variant="ghost" onPress={() => setCreating(false)} />
              )}
            </View>
          </Card>
        )}

        {state.groups.map((g) => {
          const total = summarizeGroup(g).totalCents;
          return (
            <Pressable
              key={g.id}
              onPress={() => onOpen(g.id)}
              style={({ pressed }) => [pressed && { opacity: 0.85 }]}
            >
              <Card style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={{
                      fontSize: fontSize.lg,
                      fontWeight: fontWeight.semibold,
                      color: colors.text,
                    }}
                  >
                    {g.name}
                  </Text>
                  <Muted>
                    {g.members.length} people · {g.expenses.length} expenses
                  </Muted>
                </View>
                <Text
                  style={{
                    fontSize: fontSize.lg,
                    fontWeight: fontWeight.bold,
                    color: colors.primary,
                  }}
                >
                  {formatCents(total, g.currency)}
                </Text>
              </Card>
            </Pressable>
          );
        })}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
