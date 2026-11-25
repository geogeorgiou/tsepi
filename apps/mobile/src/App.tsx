import { FairshareProvider, type StorageAdapter } from "@fairshare/core/react";
import { colors } from "@fairshare/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { GroupScreen } from "./GroupScreen";
import { HomeScreen } from "./HomeScreen";

const KEY = "fairshare:v1";
const storage: StorageAdapter = {
  load: () => AsyncStorage.getItem(KEY),
  save: (v) => AsyncStorage.setItem(KEY, v),
};

export default function App() {
  // Two screens don't need a router yet; swap in expo-router when it grows.
  const [groupId, setGroupId] = useState<string | null>(null);

  return (
    <SafeAreaProvider>
      <FairshareProvider storage={storage}>
        <SafeAreaView
          style={{ flex: 1, backgroundColor: colors.bg }}
          edges={["top", "left", "right"]}
        >
          <StatusBar style="dark" />
          {groupId ? (
            <GroupScreen groupId={groupId} onBack={() => setGroupId(null)} />
          ) : (
            <HomeScreen onOpen={setGroupId} />
          )}
        </SafeAreaView>
      </FairshareProvider>
    </SafeAreaProvider>
  );
}
