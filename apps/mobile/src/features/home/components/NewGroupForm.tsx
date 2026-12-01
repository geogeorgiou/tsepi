import { useNewGroupForm } from "@tsepi/core/react";
import { row } from "@tsepi/theme/recipes";
import { Text, View } from "react-native";
import { Button } from "#shared/components/Button";
import { Chip } from "#shared/components/Chip";
import { Dropdown } from "#shared/components/Dropdown";
import { Field } from "#shared/components/Field";
import { Input } from "#shared/components/Input";

export function NewGroupForm({ onCreated }: { onCreated: (id: string) => void }) {
  const f = useNewGroupForm();

  return (
    <View className="gap-3">
      <Field label="Group name">
        <Input value={f.fields.name} onChangeText={f.set.setName} placeholder="Lisbon trip" />
      </Field>
      <Field label="People (comma separated)">
        <Input
          value={f.fields.people}
          onChangeText={f.set.setPeople}
          placeholder="Ana, Ben, Cleo"
          autoCapitalize="words"
        />
      </Field>
      {f.fields.names.length > 0 && (
        <Field label="Which one is you?">
          <View className={row({ wrap: true })}>
            {f.fields.names.map((n, i) => (
              <Chip
                key={i}
                label={n}
                selected={i === f.fields.meIndex}
                onPress={() => f.set.setMeIndex(i)}
              />
            ))}
          </View>
        </Field>
      )}
      <Field label="Currency">
        <Dropdown
          value={f.fields.currency}
          options={f.currencyOptions}
          onChange={f.set.setCurrency}
        />
      </Field>
      {f.error && <Text className="text-xs text-danger">{f.error}</Text>}
      <Button
        title="Create group"
        intent="primary"
        disabled={!f.canSubmit}
        onPress={() => {
          const id = f.submit();
          if (id) onCreated(id);
        }}
      />
    </View>
  );
}
