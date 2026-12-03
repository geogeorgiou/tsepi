import { text } from "@tsepi/theme/recipes";
import { createContext, useContext, type ReactNode } from "react";
import { Text, View } from "react-native";

const FieldLabel = createContext<string | undefined>(undefined);

export const useFieldLabel = () => useContext(FieldLabel);

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-1">
      <Text className={text({ variant: "label" })}>{label}</Text>
      <FieldLabel.Provider value={label}>{children}</FieldLabel.Provider>
    </View>
  );
}
