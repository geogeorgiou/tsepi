import { useNewGroupForm } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { row } from "@tsepi/theme/recipes";
import { Text, View } from "react-native";
import { Button } from "#shared/components/Button";
import { Chip } from "#shared/components/Chip";
import { Dropdown } from "#shared/components/Dropdown";
import { Field } from "#shared/components/Field";
import { Input } from "#shared/components/Input";
import { useFormErrorText } from "#shared/hooks/useFormErrorText";

export function NewGroupForm({ onCreated }: { onCreated: (id: string) => void }) {
  const t = useT();
  const f = useNewGroupForm();
  const error = useFormErrorText()(f.error);

  return (
    <View className="gap-3">
      <Field label={t("newGroup.name")}>
        <Input
          value={f.fields.name}
          onChangeText={f.set.setName}
          placeholder={t("newGroup.namePlaceholder")}
        />
      </Field>
      <Field label={t("newGroup.people")}>
        <Input
          value={f.fields.people}
          onChangeText={f.set.setPeople}
          placeholder={t("newGroup.peoplePlaceholder")}
          autoCapitalize="words"
        />
      </Field>
      {f.fields.names.length > 0 && (
        <Field label={t("newGroup.whichIsYou")}>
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
      <Field label={t("newGroup.currency")}>
        <Dropdown
          value={f.fields.currency}
          options={f.currencyOptions}
          onChange={f.set.setCurrency}
        />
      </Field>
      {error && <Text className="text-xs text-danger">{error}</Text>}
      <Button
        title={t("newGroup.submit")}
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
