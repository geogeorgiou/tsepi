import "../global.css";
import { TsepiProvider, type StorageAdapter } from "@tsepi/core/react";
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
import { AllSquareCelebration } from "./components/AllSquareCelebration";
import { HideSplashWhenHydrated } from "./components/HideSplashWhenHydrated";
import { Orbs } from "./components/Orbs";
import { TabBar, type TabItem } from "./components/TabBar";

const SafeAreaView = withUniwind(RawSafeAreaView);

const KEY = "tsepi:v1";
const storage: StorageAdapter = {
  load: () => AsyncStorage.getItem(KEY),
  save: (v) => AsyncStorage.setItem(KEY, v),
};

type Tab = "home" | "activity" | "settle";

const TABS: readonly TabItem<Tab>[] = [
  { key: "home", label: "Home", icon: House },
  { key: "activity", label: "Activity", icon: Activity },
  { key: "settle", label: "Settle up", icon: Wallet },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [open, setOpen] = useState<{ id: string; intent?: GroupIntent } | null>(null);

  const openGroup = (id: string, intent?: GroupIntent) => setOpen({ id, intent });

  useEffect(() => {
    if (!open) return;
    const closeGroupInsteadOfLeavingApp = () => {
      setOpen(null);
      return true;
    };
    const sub = BackHandler.addEventListener("hardwareBackPress", closeGroupInsteadOfLeavingApp);
    return () => sub.remove();
  }, [open]);

  return (
    <SafeAreaProvider>
      <TsepiProvider storage={storage}>
        <HideSplashWhenHydrated />
        <View className="flex-1 bg-canvas">
          <Orbs />
          <SafeAreaView className="flex-1" edges={["top", "left", "right"]}>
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
          {!open && <TabBar items={TABS} active={tab} onSelect={setTab} />}
          <AllSquareCelebration />
        </View>
      </TsepiProvider>
    </SafeAreaProvider>
  );
}
