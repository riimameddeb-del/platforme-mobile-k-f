import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { getApi } from "../../../lib/api";
import { useAuth } from "../../../hooks/useAuth";

const KOFI_RED = "#FF5E5B";

interface SupporterStats {
  activeSubscriptions: number;
  totalOrders: number;
  totalSpent: number;
}

const DEMO_STATS: SupporterStats = {
  activeSubscriptions: 2,
  totalOrders: 5,
  totalSpent: 87.45,
};

const DEMO_ACTIVITY = [
  { id: "1", type: "subscription", label: "Abonnement — Marie Artiste", amount: 9.99, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "2", type: "order",        label: "Pack de brushes Procreate",  amount: 12.99, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "3", type: "donation",     label: "Don à TechCreator",          amount: 5.00,  date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "4", type: "order",        label: "Print A3 signé",             amount: 35.00, date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString() },
];

const TYPE_ICONS: Record<string, string> = {
  subscription: "⭐",
  order:        "🛍️",
  donation:     "☕",
};

export default function SupporterScreen() {
  const [stats, setStats] = useState<SupporterStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const api = getApi();
        const [subsRes, ordersRes] = await Promise.allSettled([
          api.get("/subscriptions/me"),
          api.get("/orders/me"),
        ]);
        const subs = subsRes.status === "fulfilled"
          ? (Array.isArray(subsRes.value.data) ? subsRes.value.data : subsRes.value.data?.subscriptions || [])
          : [];
        const orders = ordersRes.status === "fulfilled"
          ? (Array.isArray(ordersRes.value.data) ? ordersRes.value.data : ordersRes.value.data?.orders || [])
          : [];
        const totalSpent = orders.reduce((sum: number, o: any) => sum + Number(o.amount || 0), 0);
        setStats({
          activeSubscriptions: subs.filter((s: any) => s.status === "active").length,
          totalOrders: orders.length,
          totalSpent,
        });
      } catch {
        setStats(DEMO_STATS);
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

  const displayStats = stats ?? DEMO_STATS;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Mon espace</Text>
          <Text style={styles.subtitle}>{user?.email?.split("@")[0]}</Text>
        </View>
        <View style={styles.supporterBadge}>
          <Text style={styles.supporterBadgeText}>💙 Supporter</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: "#FFF0EF" }]}>
          <Text style={styles.statIcon}>⭐</Text>
          <Text style={styles.statValue}>{displayStats.activeSubscriptions}</Text>
          <Text style={styles.statLabel}>Abonnements</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#EFF8FF" }]}>
          <Text style={styles.statIcon}>🛍️</Text>
          <Text style={styles.statValue}>{displayStats.totalOrders}</Text>
          <Text style={styles.statLabel}>Commandes</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#F0FDF4" }]}>
          <Text style={styles.statIcon}>💰</Text>
          <Text style={styles.statValue}>{displayStats.totalSpent.toFixed(0)}€</Text>
          <Text style={styles.statLabel}>Dépensé</Text>
        </View>
      </View>

      {/* Quick actions */}
      <Text style={styles.sectionTitle}>Mes achats</Text>
      <View style={styles.actionsGrid}>
        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: "#FFF0EF" }]}
          onPress={() => router.push("/(tabs)/supporter/subscriptions")}
          activeOpacity={0.85}
        >
          <Text style={styles.actionIcon}>⭐</Text>
          <Text style={styles.actionTitle}>Abonnements</Text>
          <Text style={styles.actionSub}>Gérer mes memberships</Text>
          <Text style={styles.actionArrow}>→</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: "#EFF8FF" }]}
          onPress={() => router.push("/(tabs)/supporter/orders")}
          activeOpacity={0.85}
        >
          <Text style={styles.actionIcon}>📦</Text>
          <Text style={styles.actionTitle}>Commandes</Text>
          <Text style={styles.actionSub}>Voir mes achats</Text>
          <Text style={styles.actionArrow}>→</Text>
        </TouchableOpacity>
      </View>

      {/* Discover */}
      <Text style={styles.sectionTitle}>Découvrir</Text>
      <TouchableOpacity
        style={styles.exploreCard}
        onPress={() => router.push("/(tabs)/explore")}
        activeOpacity={0.85}
      >
        <View style={styles.exploreCardLeft}>
          <Text style={styles.exploreCardTitle}>Trouver des créateurs ☕</Text>
          <Text style={styles.exploreCardSub}>Soutenez vos créateurs préférés</Text>
          <View style={styles.exploreBtn}>
            <Text style={styles.exploreBtnText}>Explorer →</Text>
          </View>
        </View>
        <Text style={styles.exploreEmoji}>🎨</Text>
      </TouchableOpacity>

      {/* Recent activity */}
      <Text style={styles.sectionTitle}>Activité récente</Text>
      {DEMO_ACTIVITY.map((item) => (
        <View key={item.id} style={styles.activityRow}>
          <View style={styles.activityAvatar}>
            <Text style={styles.activityAvatarText}>{TYPE_ICONS[item.type] || "💳"}</Text>
          </View>
          <View style={styles.activityInfo}>
            <Text style={styles.activityLabel}>{item.label}</Text>
            <Text style={styles.activityDate}>
              {new Date(item.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
            </Text>
          </View>
          <Text style={styles.activityAmount}>-{item.amount.toFixed(2)} €</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#F9F9F9" },
  content: { paddingBottom: 48 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },

  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: "#fff", paddingHorizontal: 20, paddingVertical: 20,
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  title: { fontSize: 22, fontWeight: "800", color: "#111" },
  subtitle: { fontSize: 13, color: "#888", marginTop: 2 },
  supporterBadge: {
    backgroundColor: "#EFF8FF", borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  supporterBadgeText: { fontSize: 13, fontWeight: "600", color: "#1D4ED8" },

  statsGrid: {
    flexDirection: "row", gap: 10,
    paddingHorizontal: 16, paddingVertical: 16,
  },
  statCard: {
    flex: 1, borderRadius: 14, padding: 14, alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  statIcon: { fontSize: 22, marginBottom: 6 },
  statValue: { fontSize: 20, fontWeight: "800", color: "#111", marginBottom: 2 },
  statLabel: { fontSize: 11, color: "#888" },

  sectionTitle: {
    fontSize: 14, fontWeight: "700", color: "#888",
    marginHorizontal: 16, marginTop: 20, marginBottom: 10,
    textTransform: "uppercase", letterSpacing: 0.5,
  },

  actionsGrid: { flexDirection: "row", gap: 12, paddingHorizontal: 16 },
  actionCard: {
    flex: 1, borderRadius: 16, padding: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  actionIcon: { fontSize: 28, marginBottom: 8 },
  actionTitle: { fontSize: 15, fontWeight: "700", color: "#111", marginBottom: 2 },
  actionSub: { fontSize: 12, color: "#888", marginBottom: 10 },
  actionArrow: { fontSize: 16, color: KOFI_RED, fontWeight: "700" },

  exploreCard: {
    marginHorizontal: 16, backgroundColor: "#fff", borderRadius: 16, padding: 20,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  exploreCardLeft: { flex: 1, marginRight: 12 },
  exploreCardTitle: { fontSize: 16, fontWeight: "700", color: "#111", marginBottom: 4 },
  exploreCardSub: { fontSize: 13, color: "#666", marginBottom: 12 },
  exploreBtn: {
    alignSelf: "flex-start", backgroundColor: KOFI_RED,
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7,
  },
  exploreBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  exploreEmoji: { fontSize: 44 },

  activityRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#fff", marginHorizontal: 16, marginBottom: 8,
    borderRadius: 12, padding: 14,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  activityAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#FFF0EF", justifyContent: "center",
    alignItems: "center", marginRight: 12,
  },
  activityAvatarText: { fontSize: 18 },
  activityInfo: { flex: 1 },
  activityLabel: { fontSize: 14, fontWeight: "600", color: "#111" },
  activityDate: { fontSize: 12, color: "#aaa", marginTop: 2 },
  activityAmount: { fontSize: 14, fontWeight: "700", color: "#EF4444" },
});
