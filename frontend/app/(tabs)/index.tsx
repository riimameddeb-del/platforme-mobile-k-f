import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, TextInput, Image,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../hooks/useAuth";

const KOFI_RED = "#FF5E5B";
const KOFI_BLUE = "#29ABE0";
const BG = "#F9F9F9";

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

      {/* Top nav bar */}
      <View style={styles.navbar}>
        <View style={styles.navBrand}>
          <Text style={styles.navLogo}>☕</Text>
          <Text style={styles.navBrandText}>Ko-fi</Text>
        </View>
        <View style={styles.navRight}>
          <TouchableOpacity
            style={styles.navBtn}
            onPress={() => router.push("/(tabs)/explore")}
          >
            <Text style={styles.navBtnText}>Explorer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navBtnPrimary} onPress={logout}>
            <Text style={styles.navBtnPrimaryText}>Déconnexion</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Welcome hero */}
      <View style={styles.hero}>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>
            {user?.role === "creator" ? "👑 Créateur" : "💙 Supporter"}
          </Text>
        </View>
        <Text style={styles.heroTitle}>
          Bonjour, {user?.email?.split("@")[0]} 👋
        </Text>
        <Text style={styles.heroSub}>
          {user?.role === "creator"
            ? "Gérez votre page, vos produits et vos supporters"
            : "Découvrez et soutenez vos créateurs préférés"}
        </Text>
      </View>

      {/* Creator quick actions */}
      {user?.role === "creator" && (
        <>
          <Text style={styles.sectionTitle}>Votre espace créateur</Text>
          <View style={styles.grid2}>
            <TouchableOpacity
              style={[styles.bigCard, { backgroundColor: "#FFF0EF" }]}
              onPress={() => router.push("/(tabs)/dashboard")}
              activeOpacity={0.85}
            >
              <Text style={styles.bigCardIcon}>📊</Text>
              <Text style={styles.bigCardTitle}>Dashboard</Text>
              <Text style={styles.bigCardSub}>Stats en temps réel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.bigCard, { backgroundColor: "#EFF8FF" }]}
              onPress={() => router.push("/(tabs)/dashboard/posts")}
              activeOpacity={0.85}
            >
              <Text style={styles.bigCardIcon}>✍️</Text>
              <Text style={styles.bigCardTitle}>Publications</Text>
              <Text style={styles.bigCardSub}>Créer du contenu</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.grid2}>
            <TouchableOpacity
              style={[styles.bigCard, { backgroundColor: "#F0FDF4" }]}
              onPress={() => router.push("/(tabs)/dashboard/shop")}
              activeOpacity={0.85}
            >
              <Text style={styles.bigCardIcon}>🛍️</Text>
              <Text style={styles.bigCardTitle}>Boutique</Text>
              <Text style={styles.bigCardSub}>Vendre des produits</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.bigCard, { backgroundColor: "#FDF4FF" }]}
              onPress={() => router.push("/(tabs)/dashboard/commissions")}
              activeOpacity={0.85}
            >
              <Text style={styles.bigCardIcon}>🎨</Text>
              <Text style={styles.bigCardTitle}>Commissions</Text>
              <Text style={styles.bigCardSub}>Travaux personnalisés</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Supporter quick actions */}
      {user?.role === "supporter" && (
        <>
          <Text style={styles.sectionTitle}>Votre espace</Text>
          <View style={styles.grid2}>
            <TouchableOpacity
              style={[styles.bigCard, { backgroundColor: "#FFF0EF" }]}
              onPress={() => router.push("/(tabs)/explore")}
              activeOpacity={0.85}
            >
              <Text style={styles.bigCardIcon}>🔍</Text>
              <Text style={styles.bigCardTitle}>Explorer</Text>
              <Text style={styles.bigCardSub}>Trouver des créateurs</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.bigCard, { backgroundColor: "#EFF8FF" }]}
              onPress={() => router.push("/(tabs)/supporter/subscriptions")}
              activeOpacity={0.85}
            >
              <Text style={styles.bigCardIcon}>⭐</Text>
              <Text style={styles.bigCardTitle}>Abonnements</Text>
              <Text style={styles.bigCardSub}>Mes memberships</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.grid2}>
            <TouchableOpacity
              style={[styles.bigCard, { backgroundColor: "#F0FDF4" }]}
              onPress={() => router.push("/(tabs)/supporter/orders")}
              activeOpacity={0.85}
            >
              <Text style={styles.bigCardIcon}>📦</Text>
              <Text style={styles.bigCardTitle}>Commandes</Text>
              <Text style={styles.bigCardSub}>Mes achats</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.bigCard, { backgroundColor: "#FFFBEB" }]}
              onPress={() => router.push("/(tabs)/notifications")}
              activeOpacity={0.85}
            >
              <Text style={styles.bigCardIcon}>🔔</Text>
              <Text style={styles.bigCardTitle}>Notifications</Text>
              <Text style={styles.bigCardSub}>Mes alertes</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Explore section */}
      <Text style={styles.sectionTitle}>Découvrir des créateurs</Text>
      <TouchableOpacity
        style={styles.exploreCard}
        onPress={() => router.push("/(tabs)/explore")}
        activeOpacity={0.85}
      >
        <View style={styles.exploreCardLeft}>
          <Text style={styles.exploreCardTitle}>
            Soutenez vos créateurs préférés ☕
          </Text>
          <Text style={styles.exploreCardSub}>
            Donations, abonnements, boutique et commissions
          </Text>
          <View style={styles.exploreCardBtn}>
            <Text style={styles.exploreCardBtnText}>Explorer →</Text>
          </View>
        </View>
        <Text style={styles.exploreCardEmoji}>🎨</Text>
      </TouchableOpacity>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutBtnText}>Se déconnecter</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: BG },
  content: { paddingBottom: 48 },

  // Navbar
  navbar: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", paddingHorizontal: 20,
    paddingVertical: 14, backgroundColor: "#fff",
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  navBrand: { flexDirection: "row", alignItems: "center", gap: 8 },
  navLogo: { fontSize: 24 },
  navBrandText: { fontSize: 20, fontWeight: "800", color: "#111" },
  navRight: { flexDirection: "row", gap: 8, alignItems: "center" },
  navBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  navBtnText: { fontSize: 14, color: "#555", fontWeight: "500" },
  navBtnPrimary: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, backgroundColor: KOFI_RED,
  },
  navBtnPrimaryText: { fontSize: 14, color: "#fff", fontWeight: "600" },

  // Hero
  hero: {
    paddingHorizontal: 24, paddingTop: 28, paddingBottom: 24,
    backgroundColor: "#fff",
  },
  heroBadge: {
    alignSelf: "flex-start", backgroundColor: "#FFF0EF",
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4,
    marginBottom: 12,
  },
  heroBadgeText: { fontSize: 13, color: KOFI_RED, fontWeight: "600" },
  heroTitle: { fontSize: 26, fontWeight: "800", color: "#111", marginBottom: 6 },
  heroSub: { fontSize: 15, color: "#666", lineHeight: 22 },

  // Sections
  sectionTitle: {
    fontSize: 17, fontWeight: "700", color: "#111",
    paddingHorizontal: 24, marginTop: 24, marginBottom: 12,
  },
  grid2: {
    flexDirection: "row", gap: 12,
    paddingHorizontal: 24, marginBottom: 12,
  },
  bigCard: {
    flex: 1, borderRadius: 16, padding: 18,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  bigCardIcon: { fontSize: 28, marginBottom: 10 },
  bigCardTitle: { fontSize: 15, fontWeight: "700", color: "#111", marginBottom: 2 },
  bigCardSub: { fontSize: 12, color: "#888" },

  // Explore card
  exploreCard: {
    marginHorizontal: 24, backgroundColor: "#fff",
    borderRadius: 16, padding: 20,
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
    marginBottom: 24,
  },
  exploreCardLeft: { flex: 1, marginRight: 12 },
  exploreCardTitle: { fontSize: 16, fontWeight: "700", color: "#111", marginBottom: 6 },
  exploreCardSub: { fontSize: 13, color: "#666", marginBottom: 14, lineHeight: 18 },
  exploreCardBtn: {
    alignSelf: "flex-start", backgroundColor: KOFI_RED,
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8,
  },
  exploreCardBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  exploreCardEmoji: { fontSize: 48 },

  // Logout
  logoutBtn: {
    marginHorizontal: 24, borderRadius: 12,
    paddingVertical: 13, alignItems: "center",
    borderWidth: 1, borderColor: "#e5e7eb",
  },
  logoutBtnText: { fontSize: 14, color: "#888", fontWeight: "500" },
});
