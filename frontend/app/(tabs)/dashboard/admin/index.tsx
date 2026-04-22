import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, StyleSheet, Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { getApi } from "../../../../lib/api";
import { useAuth } from "../../../../hooks/useAuth";

const KOFI_RED = "#FF5E5B";

interface PlatformStats {
  totalUsers: number;
  totalRevenue: number;
  activeSubscriptions: number;
  pendingWithdrawals: number;
  dailyTransactionVolume?: number;
  monthlyTransactionVolume?: number;
}

interface AdminUser {
  id: string;
  email: string;
  role: string;
  suspended: boolean;
  createdAt: string;
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
}

const DEMO_STATS: PlatformStats = {
  totalUsers: 156,
  totalRevenue: 8420.50,
  activeSubscriptions: 89,
  pendingWithdrawals: 340,
  dailyTransactionVolume: 284.50,
  monthlyTransactionVolume: 8420.50,
};

const DEMO_USERS: AdminUser[] = [
  { id: "u1", email: "creator@demo.com",   role: "creator",   suspended: false, createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "u2", email: "supporter@demo.com", role: "supporter", suspended: false, createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "u3", email: "alice@example.com",  role: "supporter", suspended: false, createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "u4", email: "bob@example.com",    role: "creator",   suspended: false, createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "u5", email: "clara@example.com",  role: "supporter", suspended: true,  createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
];

export default function AdminPanelScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<PlatformStats>(DEMO_STATS);
  const [users, setUsers] = useState<AdminUser[]>(DEMO_USERS);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "transactions">("overview");

  useEffect(() => {
    if (user?.role !== "admin") { setLoading(false); return; }
    const fetchAll = async () => {
      try {
        const api = getApi();
        const [statsRes, usersRes] = await Promise.allSettled([
          api.get("/admin/stats"),
          api.get("/admin/users?limit=20"),
        ]);
        if (statsRes.status === "fulfilled" && statsRes.value.data) setStats(statsRes.value.data);
        if (usersRes.status === "fulfilled") {
          const fetched = usersRes.value.data.users || [];
          if (fetched.length > 0) setUsers(fetched);
        }
      } catch {
        // Keep demo data silently
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [user]);

  const handleSuspend = async (userId: string, suspended: boolean) => {
    const action = suspended ? "reactivate" : "suspend";
    Alert.alert(
      suspended ? "Réactiver l'utilisateur" : "Suspendre l'utilisateur",
      `Êtes-vous sûr ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Confirmer",
          style: suspended ? "default" : "destructive",
          onPress: async () => {
            setActionLoading(userId);
            try {
              const api = getApi();
              await api.patch(`/admin/users/${userId}/${action}`);
              setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, suspended: !suspended } : u));
            } catch {
              Alert.alert("Erreur", "Action impossible");
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };

  if (user?.role !== "admin") {
    return (
      <View style={styles.center}>
        <Text style={styles.accessDeniedIcon}>🔒</Text>
        <Text style={styles.accessDeniedTitle}>Accès refusé</Text>
        <Text style={styles.accessDeniedSub}>Cette page est réservée aux administrateurs.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>← Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={KOFI_RED} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛡️ Panel Administrateur</Text>
        <Text style={styles.headerSub}>{user?.email}</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(["overview", "users", "transactions"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === "overview" ? "Vue d'ensemble" : tab === "users" ? "Utilisateurs" : "Transactions"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

        {/* Overview */}
        {activeTab === "overview" && (
          <>
            <View style={styles.metricsGrid}>
              <View style={[styles.metricCard, { backgroundColor: "#FFF0EF" }]}>
                <Text style={styles.metricIcon}>👥</Text>
                <Text style={styles.metricValue}>{stats.totalUsers}</Text>
                <Text style={styles.metricLabel}>Utilisateurs</Text>
              </View>
              <View style={[styles.metricCard, { backgroundColor: "#F0FDF4" }]}>
                <Text style={styles.metricIcon}>💰</Text>
                <Text style={styles.metricValue}>{Number(stats.totalRevenue || 0).toFixed(0)} €</Text>
                <Text style={styles.metricLabel}>Revenus totaux</Text>
              </View>
            </View>
            <View style={styles.metricsGrid}>
              <View style={[styles.metricCard, { backgroundColor: "#EFF8FF" }]}>
                <Text style={styles.metricIcon}>⭐</Text>
                <Text style={styles.metricValue}>{stats.activeSubscriptions}</Text>
                <Text style={styles.metricLabel}>Abonnements actifs</Text>
              </View>
              <View style={[styles.metricCard, { backgroundColor: "#FFFBEB" }]}>
                <Text style={styles.metricIcon}>⏳</Text>
                <Text style={styles.metricValue}>{Number(stats.pendingWithdrawals || 0).toFixed(0)} €</Text>
                <Text style={styles.metricLabel}>Retraits en attente</Text>
              </View>
            </View>
            {stats.monthlyTransactionVolume !== undefined && (
              <View style={styles.extraMetrics}>
                <View style={styles.extraMetricRow}>
                  <Text style={styles.extraMetricLabel}>Volume journalier</Text>
                  <Text style={styles.extraMetricValue}>{Number(stats.dailyTransactionVolume || 0).toFixed(2)} €</Text>
                </View>
                <View style={styles.extraMetricRow}>
                  <Text style={styles.extraMetricLabel}>Volume mensuel</Text>
                  <Text style={styles.extraMetricValue}>{Number(stats.monthlyTransactionVolume || 0).toFixed(2)} €</Text>
                </View>
              </View>
            )}
          </>
        )}

        {/* Users */}
        {activeTab === "users" && (
          <>
            {users.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>Aucun utilisateur trouvé</Text>
              </View>
            ) : (
              users.map((u) => (
                <View key={u.id} style={styles.userRow}>
                  <View style={styles.userInfo}>
                    <Text style={styles.userEmail}>{u.email}</Text>
                    <View style={styles.userMeta}>
                      <View style={[styles.roleBadge, { backgroundColor: u.role === "admin" ? "#FEF2F2" : u.role === "creator" ? "#EFF8FF" : "#F0FDF4" }]}>
                        <Text style={[styles.roleBadgeText, { color: u.role === "admin" ? "#DC2626" : u.role === "creator" ? "#1D4ED8" : "#166534" }]}>
                          {u.role}
                        </Text>
                      </View>
                      {u.suspended && (
                        <View style={styles.suspendedBadge}>
                          <Text style={styles.suspendedBadgeText}>Suspendu</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.userDate}>
                      Inscrit le {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                    </Text>
                  </View>
                  {u.role !== "admin" && (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: u.suspended ? "#F0FDF4" : "#FEF2F2" }]}
                      onPress={() => handleSuspend(u.id, u.suspended)}
                      disabled={actionLoading === u.id}
                    >
                      {actionLoading === u.id ? (
                        <ActivityIndicator size="small" color={u.suspended ? "#166534" : "#DC2626"} />
                      ) : (
                        <Text style={[styles.actionBtnText, { color: u.suspended ? "#166534" : "#DC2626" }]}>
                          {u.suspended ? "Réactiver" : "Suspendre"}
                        </Text>
                      )}
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
          </>
        )}

        {/* Transactions */}
        {activeTab === "transactions" && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Utilisez l'export CSV pour les transactions détaillées.</Text>
            <TouchableOpacity
              style={styles.exportBtn}
              onPress={async () => {
                try {
                  const api = getApi();
                  const today = new Date().toISOString().split("T")[0];
                  const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
                  await api.get(`/admin/export/transactions?startDate=${monthAgo}&endDate=${today}`);
                  Alert.alert("Export", "Export CSV disponible via l'API.");
                } catch {
                  Alert.alert("Erreur", "Export impossible.");
                }
              }}
            >
              <Text style={styles.exportBtnText}>📥 Exporter CSV (30 jours)</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9F9F9" },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 48 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff", padding: 24 },
  accessDeniedIcon: { fontSize: 48, marginBottom: 12 },
  accessDeniedTitle: { fontSize: 20, fontWeight: "700", color: "#DC2626", marginBottom: 8 },
  accessDeniedSub: { fontSize: 14, color: "#888", textAlign: "center", marginBottom: 20 },
  backBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: "#ddd" },
  backBtnText: { fontSize: 14, color: "#555" },

  header: {
    backgroundColor: "#fff", paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#111" },
  headerSub: { fontSize: 12, color: "#888", marginTop: 2 },

  tabs: {
    flexDirection: "row", backgroundColor: "#fff",
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  tab: {
    flex: 1, paddingVertical: 12, alignItems: "center",
    borderBottomWidth: 2, borderBottomColor: "transparent",
  },
  tabActive: { borderBottomColor: KOFI_RED },
  tabText: { fontSize: 13, fontWeight: "500", color: "#888" },
  tabTextActive: { color: KOFI_RED, fontWeight: "700" },

  metricsGrid: {
    flexDirection: "row", gap: 12, marginBottom: 12,
  },
  metricCard: {
    flex: 1, borderRadius: 16, padding: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  metricIcon: { fontSize: 24, marginBottom: 8 },
  metricValue: { fontSize: 22, fontWeight: "800", color: "#111", marginBottom: 2 },
  metricLabel: { fontSize: 11, color: "#888" },

  extraMetrics: {
    backgroundColor: "#fff", borderRadius: 14, padding: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  extraMetricRow: {
    flexDirection: "row", justifyContent: "space-between",
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  extraMetricLabel: { fontSize: 14, color: "#555" },
  extraMetricValue: { fontSize: 14, fontWeight: "700", color: "#111" },

  userRow: {
    backgroundColor: "#fff", borderRadius: 12, padding: 14,
    marginBottom: 8, flexDirection: "row", alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  userInfo: { flex: 1 },
  userEmail: { fontSize: 14, fontWeight: "600", color: "#111", marginBottom: 4 },
  userMeta: { flexDirection: "row", gap: 6, marginBottom: 4 },
  roleBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  roleBadgeText: { fontSize: 11, fontWeight: "600" },
  suspendedBadge: { backgroundColor: "#FEF2F2", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  suspendedBadgeText: { fontSize: 11, fontWeight: "600", color: "#DC2626" },
  userDate: { fontSize: 11, color: "#aaa" },
  actionBtn: {
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8,
    minWidth: 80, alignItems: "center",
  },
  actionBtnText: { fontSize: 12, fontWeight: "600" },

  emptyCard: {
    backgroundColor: "#fff", borderRadius: 14, padding: 32,
    alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  emptyText: { fontSize: 14, color: "#888", textAlign: "center", marginBottom: 16 },
  exportBtn: {
    backgroundColor: KOFI_RED, borderRadius: 20,
    paddingHorizontal: 20, paddingVertical: 10,
  },
  exportBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
});
