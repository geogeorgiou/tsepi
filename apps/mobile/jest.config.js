module.exports = {
  preset: "jest-expo",
  setupFiles: ["./jest.setup.ts"],
  testMatch: ["<rootDir>/src/**/*.test.tsx", "<rootDir>/src/**/*.test.ts"],
  moduleNameMapper: { "\\.css$": "<rootDir>/jest.style-stub.js" },
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|expo-.*|@react-native-async-storage/.*|@shopify/react-native-skia|uniwind|react-native-.*))",
  ],
};
