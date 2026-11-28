import { CURRENCIES } from "@fairshare/core";
import { useFairshare } from "@fairshare/core/react";
import { row } from "@fairshare/theme/recipes";
import { useState } from "react";
import { View } from "react-native";
import { Button } from "#shared/components/Button";
import { Chip } from "#shared/components/Chip";
import { Dropdown } from "#shared/components/Dropdown";
import { Field } from "#shared/components/Field";
import { Input } from "#shared/components/Input";

/** Name, people, which one is me, currency. Calls `onCreated` with the new group's id. */
export function NewGroupForm({ onCreated }: { onCreated: (id: string) => void }) {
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
