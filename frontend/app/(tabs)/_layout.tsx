import { Tabs } from "expo-router";
import { View, Text, StyleSheet } from "react-native";
import { useAuth } from "../../hooks/useAuth";

const KOFI_RED = "#FF5E5B";

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <Text style={styles.iconEmoji}>{emoji}</Text>
    </View>
  );
}

export default function TabsLayout() {
  const { user, isLoading } = useAuth();
  const isCreator = user?.role === "creator";
  const isSupporter = user?.role === "supporter";
  const isAdmin = user?.role === "admin";
  // Show dashboard tab for creator/admin, hide for supporter
  // During loading, show all tabs to avoid flicker
  const showDashboard = isLoading || isCreator || isAdmin;
  const showSupporter = isLoading || isSupporter;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopColor: "#f0f0f0",
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarActiveTintColor: KOFI_RED,
        tabBarInactiveTintColor: "#aaa",
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Accueil",
          tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explorer",
          tabBarIcon: ({ focused }) => <TabIcon emoji="🔍" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: "Notifs",
          tabBarIcon: ({ focused }) => <TabIcon emoji="🔔" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ focused }) => <TabIcon emoji="📊" focused={focused} />,
          href: showDashboard ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="supporter"
        options={{
          title: "Mes achats",
          tabBarIcon: ({ focused }) => <TabIcon emoji="🛍️" focused={focused} />,
          href: showSupporter ? undefined : null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 32, height: 32, borderRadius: 16,
    justifyContent: "center", alignItems: "center",
  },
  iconWrapActive: { backgroundColor: "#FFF0EF" },
  iconEmoji: { fontSize: 18 },
});
