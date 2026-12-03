import * as Haptics from "expo-haptics";

const ignore = () => {};

export const haptics = {
  reveal: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(ignore),
  deleted: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore),
};
