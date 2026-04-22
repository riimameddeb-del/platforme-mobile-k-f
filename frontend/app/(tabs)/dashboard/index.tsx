import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { getApi } from "../../../lib/api";
import { useSocket } from "../../../lib/socket";
import { useAuth } from "../../../hooks/useAuth";

const KOFI_RED = "#FF5E5B";

interface Stats {
  todayEarnings: number;
  monthEarnings: number;
  allTimeEarnings: number;
  activeSubscribers: number;
}
interface ChartPoint { date: string; amount: number; }
interface Transaction {
  id: string; type: string; amount: number;
  currency: string; supporterName?: string; createdAt: string;
}

const DEMO_STATS: Stats = {
  todayEarnings: 47.50,
  monthEarnings: 312.80,
  allTimeEarnings: 2847.60,
  activeSubscribers: 23,
};

const DEMO_CHART: ChartPoint[] = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(Date.now() - (29 - i) * 86400000).toISOString(),
  amount: [12, 8, 25, 40, 15, 30, 55, 20, 45, 10, 35, 60, 22, 18, 42, 28, 50, 14, 38, 65, 24, 16, 44, 32, 58, 20, 36, 48, 26, 52][i],
}));

const DEMO_TRANSACTIONS: Transaction[] = [
  { id: "1", type: "donation",     amount: 5,     currency: "€", supporterName: "Alice M.",  createdAt: new Date(Date.now() - 1 * 3600000).toISOString() },
  { id: "2", type: "subscription", amount: 9.99,  currency: "€", supporterName: "Bob K.",    createdAt: new Date(Date.now() - 3 * 3600000).toISOString() },
  { id: "3", type: "order",        amount: 24.99, currency: "€", supporterName: "Clara D.",  createdAt: new Date(Date.now() - 6 * 3600000).toISOString() },
  { id: "4", type: "donation",     amount: 10,    currency: "€", supporterName: "David R.",  createdAt: new Date(Date.now() - 12 * 3600000).toISOString() },
  { id: "5", type: "subscription", amount: 24.99, currency: "€", supporterName: "Emma L.",   createdAt: new Date(Date.now() - 24 * 3600000).toISOString() },
];

const NAV_SECTIONS = [
  { icon: "✍️", label: "Publications",    route: "/dashboard/posts",       bg: "#EFF8FF",  desc: "Gérer vos articles" },
  { icon: "🛍️", label: "Boutique",        route: "/dashboard/shop",        bg: "#F0FDF4",  desc: "Vos produits" },
  { icon: "🎨", label: "Commissions",     route: "/dashboard/commissions", bg: "#FDF4FF",  desc: "Demandes clients" },
  { icon: "⚙️", label: "Paramètres",      route: "/dashboard/settings",    bg: "#FFF0EF",  desc: "Profil & compte" },
  { icon: "💰", label: "Retrait",         route: "/dashboard/withdrawal",  bg: "#FFFBEB",  desc: "Virer vos gains" },
  { icon: "🪪", label: "Vérification",    route: "/dashboard/kyc",         bg: "#F0FDF4",  desc: "Identité KYC" },
];

const ADMIN_SECTIONS = [
  { icon: "📊", label: "Statistiques",   route: "/dashboard/admin/stats",       bg: "#EFF8FF" },
  { icon: "👥", label: "Utilisateurs",   route: "/dashboard/admin/users",       bg: "#FFF0EF" },
  { icon: "💳", label: "Retraits",       route: "/dashboard/admin/withdrawals", bg: "#FFFBEB" },
];

export default function DashboardScreen() {
  const [stats, setStats] = useState<Stats>(DEMO_STATS);
  const [chartData, setChartData] = useState<ChartPoint[]>(DEMO_CHART);
  const [transactions, setTransactions] = useState<Transaction[]>(DEMO_TRANSACTIONS);
  const { socket, isConnected } = useSocket();
  const { user } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const api = getApi();
        const [statsRes, earningsRes, txRes] = await Promise.allSettled([
          api.get("/dashboard/stats"),
          api.get("/dashboard/earnings"),
          api.get("/dashboard/transactions"),
        ]);
        if (statsRes.status === "fulfilled" && statsRes.value.data?.todayEarnings !== undefined)
          setStats(statsRes.value.data);
        if (earningsRes.status === "fulfilled" && (earningsRes.value.data || []).length > 0)
          setChartData(earningsRes.value.data);
        if (txRes.status === "fulfilled" && (txRes.value.data || []).length > 0)
          setTransactions(txRes.value.data.slice(0, 5));
      } catch { /* keep demo */ }
    };
    fetchAll();
  }, []);

  useEffect(() => {
    if (!socket || !isConnected) return;
    const onDonation = (data: any) => {
      setStats((p) => ({ ...p, todayEarnings: p.todayEarnings + data.amount, allTimeEarnings: p.allTimeEarnings + data.amount }));
      setTransactions((prev) => [{ ...data, type: "donation" }, ...prev].slice(0, 5));
    };
    const onSub = () => setStats((p) => ({ ...p, activeSubscribers: p.activeSubscribers + 1 }));
    socket.on("dashboard:donation", onDonation);
    socket.on("dashboard:subscription", onSub);
    return () => { socket.off("dashboard:donation", onDonation); socket.off("dashboard:subscription", onSub); };
  }, [socket, isConnected]);

  const fmt = (n: number) => `${(n ?? 0).toFixed(2)} €`;
  const maxAmount = Math.max(...chartData.map((d) => d.amount), 1);

  const go = (route: string) => router.push(route as any);

  const mainContent = (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Tableau de bord</Text>
          <Text style={styles.headerSub}>{user?.email}</Text>
        </View>
        <View style={[styles.livePill, { backgroundColor: isConnected ? "#F0FDF4" : "#F3F4F6" }]}>
          <View style={[styles.liveDot, { backgroundColor: isConnected ? "#22C55E" : "#9CA3AF" }]} />
          <Text style={[styles.liveText, { color: isConnected ? "#166534" : "#6B7280" }]}>
            {isConnected ? "En direct" : "Démo"}
          </Text>
        </View>
      </View>

      {/* ── Stats ── */}
      <View style={styles.statsRow}>
        {[
          { icon: "☀️", value: fmt(stats.todayEarnings),    label: "Aujourd'hui", bg: "#FFF0EF" },
          { icon: "📅", value: fmt(stats.monthEarnings),    label: "Ce mois",     bg: "#EFF8FF" },
          { icon: "💰", value: fmt(stats.allTimeEarnings),  label: "Total",       bg: "#F0FDF4" },
          { icon: "⭐", value: String(stats.activeSubscribers), label: "Abonnés", bg: "#FDF4FF" },
        ].map((s) => (
          <View key={s.label} style={[styles.statCard, { backgroundColor: s.bg }]}>
            <Text style={styles.statIcon}>{s.icon}</Text>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* ── Chart ── */}
      <Text style={styles.sectionTitle}>📈 Revenus — 30 derniers jours</Text>
      <View style={styles.chartCard}>
        <View style={styles.barsRow}>
          {chartData.slice(-30).map((point, i) => {
            const h = Math.max(4, Math.round((point.amount / maxAmount) * 80));
            return (
              <View key={i} style={styles.barWrapper}>
                <View style={[styles.bar, { height: h }]} />
              </View>
            );
          })}
        </View>
        <View style={styles.chartLabels}>
          <Text style={styles.chartLabel}>
            {new Date(chartData[0].date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
          </Text>
          <Text style={styles.chartLabel}>
            {new Date(chartData[chartData.length - 1].date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
          </Text>
        </View>
      </View>

      {/* ── Navigation sections ── */}
      <Text style={styles.sectionTitle}>🗂 Gérer</Text>
      <View style={styles.navGrid}>
        {NAV_SECTIONS.map(({ icon, label, route, bg, desc }) => (
          <TouchableOpacity
            key={label}
            style={[styles.navCard, { backgroundColor: bg }]}
            onPress={() => go(route)}
            activeOpacity={0.85}
          >
            <Text style={styles.navIcon}>{icon}</Text>
            <Text style={styles.navLabel}>{label}</Text>
            <Text style={styles.navDesc}>{desc}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Admin sections ── */}
      {isAdmin && (
        <>
          <Text style={styles.sectionTitle}>🛡️ Administration</Text>
          <View style={styles.navGrid}>
            {ADMIN_SECTIONS.map(({ icon, label, route, bg }) => (
              <TouchableOpacity
                key={label}
                style={[styles.navCard, { backgroundColor: bg }]}
                onPress={() => go(route)}
                activeOpacity={0.85}
              >
                <Text style={styles.navIcon}>{icon}</Text>
                <Text style={styles.navLabel}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {/* ── Recent transactions ── */}
      <Text style={styles.sectionTitle}>💳 Transactions récentes</Text>
      {transactions.map((tx, i) => (
        <View key={tx.id || i} style={styles.txRow}>
          <View style={styles.txAvatar}>
            <Text style={styles.txAvatarText}>
              {tx.type === "donation" ? "☕" : tx.type === "subscription" ? "⭐" : "🛍️"}
            </Text>
          </View>
          <View style={styles.txInfo}>
            <Text style={styles.txName}>{tx.supporterName || "Anonyme"}</Text>
            <Text style={styles.txType}>
              {tx.type === "donation" ? "Don" : tx.type === "subscription" ? "Abonnement" : "Commande"}
            </Text>
            <Text style={styles.txDate}>
              {new Date(tx.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
            </Text>
          </View>
          <Text style={styles.txAmount}>+{Number(tx.amount).toFixed(2)} {tx.currency || "€"}</Text>
        </View>
      ))}

      {/* ── View public page ── */}
      <TouchableOpacity
        style={styles.viewPageBtn}
        onPress={() => go(`/${user?.email?.split("@")[0]}`)}
        activeOpacity={0.85}
      >
        <Text style={styles.viewPageBtnText}>👁 Voir ma page publique</Text>
      </TouchableOpacity>

    </ScrollView>
  );

  if (isWide) {
    return (
      <View style={styles.wideLayout}>
        {/* Sidebar */}
        <View style={styles.sidebar}>
          <Text style={styles.sidebarBrand}>☕ Ko-Fi</Text>
          <Text style={styles.sidebarSection}>CRÉATEUR</Text>
          {NAV_SECTIONS.map(({ icon, label, route }) => (
            <TouchableOpacity key={label} style={styles.sidebarLink} onPress={() => go(route)} activeOpacity={0.8}>
              <Text style={styles.sidebarIcon}>{icon}</Text>
              <Text style={styles.sidebarLabel}>{label}</Text>
            </TouchableOpacity>
          ))}
          {isAdmin && (
            <>
              <Text style={[styles.sidebarSection, { marginTop: 16 }]}>ADMIN</Text>
              {ADMIN_SECTIONS.map(({ icon, label, route }) => (
                <TouchableOpacity key={label} style={styles.sidebarLink} onPress={() => go(route)} activeOpacity={0.8}>
                  <Text style={styles.sidebarIcon}>{icon}</Text>
                  <Text style={styles.sidebarLabel}>{label}</Text>
                </TouchableOpacity>
              ))}
            </>
          )}
        </View>
        <View style={styles.wideMain}>{mainContent}</View>
      </View>
    );
  }

  return mainContent;
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#F9F9F9" },
  content: { paddingBottom: 48 },

  // Wide layout
  wideLayout: { flex: 1, flexDirection: "row" },
  sidebar: { width: 220, backgroundColor: "#fff", borderRightWidth: 1, borderRightColor: "#f0f0f0", paddingTop: 28, paddingHorizontal: 14 },
  sidebarBrand: { fontSize: 20, fontWeight: "800", color: KOFI_RED, marginBottom: 20, paddingLeft: 6 },
  sidebarSection: { fontSize: 10, fontWeight: "700", color: "#9CA3AF", letterSpacing: 1, paddingLeft: 6, marginBottom: 6 },
  sidebarLink: { flexDirection: "row", alignItems: "center", paddingVertical: 10, paddingHorizontal: 6, borderRadius: 10, marginBottom: 2 },
  sidebarIcon: { fontSize: 16, marginRight: 10 },
  sidebarLabel: { fontSize: 14, fontWeight: "500", color: "#374151" },
  wideMain: { flex: 1 },

  // Header
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 20, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: "#f0f0f0" },
  headerTitle: { fontSize: 22, fontWeight: "800", color: "#111" },
  headerSub: { fontSize: 12, color: "#888", marginTop: 2 },
  livePill: { flexDirection: "row", alignItems: "center", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, gap: 5 },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  liveText: { fontSize: 11, fontWeight: "600" },

  // Stats
  statsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, paddingHorizontal: 14, paddingTop: 14 },
  statCard: { width: "47%", borderRadius: 14, padding: 14, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  statIcon: { fontSize: 20, marginBottom: 6 },
  statValue: { fontSize: 18, fontWeight: "800", color: "#111", marginBottom: 2 },
  statLabel: { fontSize: 11, color: "#888" },

  // Chart
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#111", paddingHorizontal: 16, marginTop: 22, marginBottom: 10 },
  chartCard: { marginHorizontal: 14, backgroundColor: "#fff", borderRadius: 14, padding: 14, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  barsRow: { flexDirection: "row", alignItems: "flex-end", height: 80, gap: 2 },
  barWrapper: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  bar: { width: "100%", borderRadius: 2, minHeight: 4, backgroundColor: KOFI_RED },
  chartLabels: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  chartLabel: { fontSize: 10, color: "#aaa" },

  // Nav grid
  navGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, paddingHorizontal: 14 },
  navCard: { width: "47%", borderRadius: 14, padding: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  navIcon: { fontSize: 26, marginBottom: 8 },
  navLabel: { fontSize: 14, fontWeight: "700", color: "#111", marginBottom: 2 },
  navDesc: { fontSize: 11, color: "#888" },

  // Transactions
  txRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", marginHorizontal: 14, marginBottom: 8, borderRadius: 12, padding: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1 },
  txAvatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: "#FFF0EF", justifyContent: "center", alignItems: "center", marginRight: 10 },
  txAvatarText: { fontSize: 16 },
  txInfo: { flex: 1 },
  txName: { fontSize: 13, fontWeight: "600", color: "#111" },
  txType: { fontSize: 11, color: "#888", marginTop: 1 },
  txDate: { fontSize: 10, color: "#aaa" },
  txAmount: { fontSize: 14, fontWeight: "700", color: "#22C55E" },

  // View page
  viewPageBtn: { marginHorizontal: 14, marginTop: 18, borderWidth: 1.5, borderColor: KOFI_RED, borderRadius: 25, paddingVertical: 12, alignItems: "center" },
  viewPageBtnText: { fontSize: 14, fontWeight: "600", color: KOFI_RED },
});
