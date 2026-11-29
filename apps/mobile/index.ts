import { registerRootComponent } from "expo";
import * as SplashScreen from "expo-splash-screen";
import App from "./src/app/App";

void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ fade: true, duration: 200 });

registerRootComponent(App);
