import "../global.css";
import { FairshareProvider, type StorageAdapter } from "@fairshare/core/react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { Activity, House, Wallet } from "lucide-react-native";
import { useEffect, useState } from "react";
import { BackHandler, View } from "react-native";
import { SafeAreaProvider, SafeAreaView as RawSafeAreaView } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import { ActivityPage } from "#features/activity";
import { GroupPage } from "#features/group";
import { HomePage } from "#features/home";
import { SettleUpPage } from "#features/settle-up";
import type { GroupIntent } from "#shared/types";
import { Orbs } from "./components/Orbs";
import { TabBar, type TabItem } from "./components/TabBar";

// Third-party components need withUniwind to accept className.
const SafeAreaView = withUniwind(RawSafeAreaView);

const KEY = "fairshare:v1";
const storage: StorageAdapter = {
  load: () => AsyncStorage.getItem(KEY),
  save: (v) => AsyncStorage.setItem(KEY, v),
};

type Tab = "home" | "activity" | "settle";
// Only tabs with a destination. A "Groups" tab waits for a group list screen; the home
// carousel covers it for now.
const TABS: readonly TabItem<Tab>[] = [
  { key: "home", label: "Home", icon: House },
  { key: "activity", label: "Activity", icon: Activity },
  { key: "settle", label: "Settle up", icon: Wallet },
];

export default function App() {
  // State-based navigation: a tab, plus an open group on top of it. No router.
  const [tab, setTab] = useState<Tab>("home");
  const [open, setOpen] = useState<{ id: string; intent?: GroupIntent } | null>(null);
  const openGroup = (id: string, intent?: GroupIntent) => setOpen({ id, intent });

  // Android back closes the group instead of leaving the app.
  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setOpen(null);
      return true;
    });
    return () => sub.remove();
  }, [open]);

  return (
    <SafeAreaProvider>
      <FairshareProvider storage={storage}>
        <View className="flex-1 bg-canvas">
          <Orbs />
          <SafeAreaView className="flex-1" edges={["top", "left", "right"]}>
            {/* "auto" follows the system colour scheme, like the theme does. */}
            <StatusBar style="auto" />
            {open ? (
              <GroupPage
                key={open.id}
                groupId={open.id}
                intent={open.intent}
                onBack={() => setOpen(null)}
              />
            ) : tab === "home" ? (
              <HomePage onOpen={openGroup} />
            ) : tab === "activity" ? (
              <ActivityPage onOpen={openGroup} />
            ) : (
              <SettleUpPage />
            )}
          </SafeAreaView>
          {/* The group screen has its own floating bar (Settle up / Add expense). */}
          {!open && <TabBar items={TABS} active={tab} onSelect={setTab} />}
        </View>
      </FairshareProvider>
    </SafeAreaProvider>
  );
}
