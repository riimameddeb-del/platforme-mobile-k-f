import { Stack } from "expo-router";

export default function DashboardLayout() {
  return (
    <Stack
      screenOptions={{
        // All screens manage their own header visually
        headerShown: false,
      }}
    >
      <Stack.Screen name="index"              options={{ headerShown: false }} />
      <Stack.Screen name="posts"              options={{ headerShown: false }} />
      <Stack.Screen name="posts-detail"       options={{ headerShown: false }} />
      <Stack.Screen name="shop"               options={{ headerShown: false }} />
      <Stack.Screen name="shop-detail"        options={{ headerShown: false }} />
      <Stack.Screen name="commissions"        options={{ headerShown: false }} />
      <Stack.Screen name="commissions-detail" options={{ headerShown: false }} />
      <Stack.Screen name="settings"           options={{ headerShown: false }} />
      <Stack.Screen name="withdrawal"         options={{ headerShown: false }} />
      <Stack.Screen name="kyc"                options={{ headerShown: false }} />
      <Stack.Screen name="admin"              options={{ headerShown: false }} />
    </Stack>
  );
}
