import { text } from "@tsepi/theme/recipes";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Text, View } from "react-native";

const FieldLabel = createContext<{ label: string; claim: () => void } | undefined>(undefined);

export function useFieldLabel() {
  const field = useContext(FieldLabel);
  useEffect(() => field?.claim(), [field]);
  return field?.label;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  const [claimedByChild, setClaimedByChild] = useState(false);
  const field = useMemo(() => ({ label, claim: () => setClaimedByChild(true) }), [label]);
  return (
    <View className="gap-1">
      <Text
        importantForAccessibility={claimedByChild ? "no" : "auto"}
        accessibilityElementsHidden={claimedByChild}
        className={text({ variant: "label" })}
      >
        {label}
      </Text>
      <FieldLabel.Provider value={field}>{children}</FieldLabel.Provider>
    </View>
  );
}
