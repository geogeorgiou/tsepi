// Expo's Metro config auto-detects the pnpm workspace (SDK 52+): it watches the
// monorepo root and resolves node_modules from both the app and the root, so
// `@fairshare/core` / `@fairshare/theme` are compiled straight from their TS source.
// Nothing to customise yet — this file is here so you know where to do it.
const { getDefaultConfig } = require("expo/metro-config");

module.exports = getDefaultConfig(__dirname);
