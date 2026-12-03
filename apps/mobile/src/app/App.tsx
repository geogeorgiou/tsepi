import "../global.css";
import { TsepiProvider, useHydrated, useTsepi, type StorageAdapter } from "@tsepi/core/react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { Activity, House, Wallet } from "lucide-react-native";
import { isLanguage, useT } from "@tsepi/i18n";
import { type ComponentProps, type ComponentType, useEffect, useState } from "react";
import { BackHandler, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView as RawSafeAreaView } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import { ActivityPage } from "#features/activity";
import { GroupPage } from "#features/group";
import { HomePage } from "#features/home";
import { SettleUpPage } from "#features/settle-up";
import { LanguageProvider } from "#shared/components/LanguageProvider";
import type { GroupIntent } from "#shared/types";
import { AllSquareCelebration } from "./components/AllSquareCelebration";
import { DeletedGroupNotice } from "./components/DeletedGroupNotice";
import { HideSplashWhenHydrated } from "./components/HideSplashWhenHydrated";
import { LanguageScreen } from "./components/LanguageScreen";
import { Orbs } from "./components/Orbs";
import { TabBar, type TabItem } from "./components/TabBar";

const SafeAreaView = withUniwind(RawSafeAreaView);

const KEY = "tsepi:v1";
const storage: StorageAdapter = {
  load: () => AsyncStorage.getItem(KEY),
  save: (v) => AsyncStorage.setItem(KEY, v),
};

type Tab = "home" | "activity" | "settle";

const StoreProvider: ComponentType<ComponentProps<typeof TsepiProvider>> =
  process.env.EXPO_PUBLIC_E2E === "1"
    ? (require("./components/E2ESeedProvider") as typeof import("./components/E2ESeedProvider"))
        .E2ESeedProvider
    : TsepiProvider;

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StoreProvider storage={storage}>
          <LanguageProvider>
            <HideSplashWhenHydrated />
            <Shell />
          </LanguageProvider>
        </StoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Shell() {
  const hydrated = useHydrated();
  const chosen = useTsepi((s) => isLanguage(s.language));
  if (hydrated && !chosen) {
    return (
      <View className="flex-1 bg-canvas">
        <Orbs />
        <SafeAreaView className="flex-1">
          <StatusBar style="auto" />
          <LanguageScreen />
        </SafeAreaView>
      </View>
    );
  }
  return <Tabs />;
}

function Tabs() {
  const t = useT();
  const tabs: readonly TabItem<Tab>[] = [
    { key: "home", label: t("nav.home"), icon: House },
    { key: "activity", label: t("nav.activity"), icon: Activity },
    { key: "settle", label: t("nav.settleUp"), icon: Wallet },
  ];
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
      {!open && <TabBar items={tabs} active={tab} onSelect={setTab} />}
      <DeletedGroupNotice />
      <AllSquareCelebration />
    </View>
  );
}
