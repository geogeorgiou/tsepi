import "./global.css";
import { FairshareProvider, type StorageAdapter } from "@fairshare/core/react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { View } from "react-native";
import { SafeAreaProvider, SafeAreaView as RawSafeAreaView } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import { GroupScreen } from "./GroupScreen";
import { HomeScreen } from "./HomeScreen";
import { Orbs } from "./ui";

// Third-party components need withUniwind to accept className.
const SafeAreaView = withUniwind(RawSafeAreaView);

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
        <View className="flex-1 bg-canvas">
          <Orbs />
          <SafeAreaView className="flex-1" edges={["top", "left", "right"]}>
            {/* "auto" follows the system colour scheme, like the theme does. */}
            <StatusBar style="auto" />
            {groupId ? (
              <GroupScreen groupId={groupId} onBack={() => setGroupId(null)} />
            ) : (
              <HomeScreen onOpen={setGroupId} />
            )}
          </SafeAreaView>
        </View>
      </FairshareProvider>
    </SafeAreaProvider>
  );
}
