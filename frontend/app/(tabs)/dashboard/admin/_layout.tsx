import { Stack } from "expo-router";

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index"       options={{ headerShown: false }} />
      <Stack.Screen name="users"       options={{ headerShown: false }} />
      <Stack.Screen name="withdrawals" options={{ headerShown: false }} />
      <Stack.Screen name="stats"       options={{ headerShown: false }} />
    </Stack>
  );
}
