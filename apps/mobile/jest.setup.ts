const mockView = () => require("react-native").View;

jest.mock("react-native-reanimated", () => require("react-native-reanimated/mock"));
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock(
  "react-native-safe-area-context",
  () => require("react-native-safe-area-context/jest/mock").default,
);
jest.mock("@shopify/react-native-skia", () => new Proxy({}, { get: () => mockView() }));
jest.mock("expo-blur", () => ({ BlurView: mockView() }));
jest.mock("react-native-fast-confetti", () => ({ Confetti: mockView(), PIConfetti: mockView() }));
jest.mock("lucide-react-native", () => new Proxy({}, { get: () => mockView() }));
jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: "light" },
  NotificationFeedbackType: { Success: "success" },
}));
require("react-native-gesture-handler/jestSetup");
