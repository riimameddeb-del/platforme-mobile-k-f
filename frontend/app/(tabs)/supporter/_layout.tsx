import { Stack } from "expo-router";
import { useI18n } from "../../../hooks/useI18n";

export default function SupporterLayout() {
  const { t } = useI18n();

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        title: t("common.supporter"),
      }}
    >
      <Stack.Screen name="index" options={{ title: t("common.supporter") }} />
      <Stack.Screen name="subscriptions" options={{ title: t("subscription.subscriptions") }} />
      <Stack.Screen name="orders" options={{ title: t("shop.orders") }} />
    </Stack>
  );
}
