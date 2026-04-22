import { useState, useEffect } from "react";
import { View, Text, ScrollView, ActivityIndicator, StyleSheet } from "react-native";
import { getApi } from "../../../../lib/api";

const KOFI_RED = "#FF5E5B";

interface PlatformStats {
  totalUsers: number;
  totalTransactions: number;
  activeSubscriptions: number;
  pendingWithdrawals: number;
  dailyVolume: number;
  monthlyVolume: number;
}

const DEMO_STATS: PlatformStats = {
  totalUsers: 156,
  totalTransactions: 342,
  activeSubscriptions: 89,
  pendingWithdrawals: 340,
  dailyVolume: 284.50,
  monthlyVolume: 8420.50,
};

export default function AdminStatsScreen() {
  const [stats, setStats] = useState<PlatformStats>(DEMO_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const api = getApi();
        const response = await api.get("/admin/stats");
        if (response.data) setStats(response.data);
      } catch {
        // Keep demo data silently
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={KOFI_RED} />
      </View>
    );
  }

  const metrics = [
    { label: "Utilisateurs totaux", value: String(stats.totalUsers), icon: "👥", bg: "#FFF0EF" },
    { label: "Transactions totales", value: String(stats.totalTransactions), icon: "💳", bg: "#EFF8FF" },
    { label: "Abonnements actifs", value: String(stats.activeSubscriptions), icon: "⭐", bg: "#FDF4FF" },
    { label: "Retraits en attente", value: `${Number(stats.pendingWithdrawals).toFixed(2)} €`, icon: "⏳", bg: "#FFFBEB" },
    { label: "Volume journalier", value: `${Number(stats.dailyVolume).toFixed(2)} €`, icon: "📈", bg: "#F0FDF4" },
    { label: "Volume mensuel", value: `${Number(stats.monthlyVolume).toFixed(2)} €`, icon: "💰", bg: "#F0FDF4" },
  ];

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Statistiques de la plateforme</Text>
      {metrics.map((m) => (
        <View key={m.label} style={[styles.card, { backgroundColor: m.bg }]}>
          <Text style={styles.cardIcon}>{m.icon}</Text>
          <View style={styles.cardBody}>
            <Text style={styles.cardLabel}>{m.label}</Text>
            <Text style={styles.cardValue}>{m.value}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#F9F9F9" },
  content: { padding: 16, paddingBottom: 48 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "800", color: "#111", marginBottom: 16 },
  card: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, padding: 16, marginBottom: 12,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  cardIcon: { fontSize: 28, marginRight: 14 },
  cardBody: { flex: 1 },
  cardLabel: { fontSize: 13, color: "#888", marginBottom: 4 },
  cardValue: { fontSize: 22, fontWeight: "800", color: "#111" },
});
