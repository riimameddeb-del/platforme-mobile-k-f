import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from "react-native";
import { getApi } from "../../lib/api";

const KOFI_RED = "#FF5E5B";

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

const TYPE_CONFIG: Record<string, { icon: string; color: string }> = {
  donation:       { icon: "☕", color: "#FFF0EF" },
  subscription:   { icon: "⭐", color: "#FDF4FF" },
  order:          { icon: "📦", color: "#F0FDF4" },
  commission:     { icon: "🎨", color: "#EFF8FF" },
  post:           { icon: "✍️", color: "#FFFBEB" },
  payment_failure:{ icon: "⚠️", color: "#FEF2F2" },
};

const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    type: "donation",
    title: "Nouveau don reçu ☕",
    body: "alice@example.com vous a offert un café de 5 €. Merci pour votre soutien !",
    read: false,
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "n2",
    type: "subscription",
    title: "Nouvel abonnement ⭐",
    body: "bob@example.com s'est abonné au palier « Fan ⭐ » pour 9,99 €/mois.",
    read: false,
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "n3",
    type: "order",
    title: "Nouvelle commande 📦",
    body: "clara@example.com a commandé « Pack de brushes Procreate » pour 12,99 €.",
    read: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "n4",
    type: "commission",
    title: "Commission acceptée 🎨",
    body: "Votre demande de commission « Portrait numérique » a été acceptée par le créateur.",
    read: true,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>(DEMO_NOTIFICATIONS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const api = getApi();
        const response = await api.get("/notifications");
        const data = response.data.notifications || response.data || [];
        if (data.length > 0) {
          setNotifications(data);
          // Mark all as read
          if (data.some((n: Notification) => !n.read)) {
            await api.patch("/notifications/read-all");
          }
        }
      } catch {
        // Keep demo data silently
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={KOFI_RED} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount} nouvelles</Text>
          </View>
        )}
      </View>

      {/* Empty state */}
      {notifications.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🔔</Text>
          <Text style={styles.emptyTitle}>Aucune notification</Text>
          <Text style={styles.emptySub}>
            Vous serez notifié des dons, abonnements et commandes ici
          </Text>
        </View>
      )}

      {/* Notifications list */}
      {notifications.map((notif) => {
        const cfg = TYPE_CONFIG[notif.type] || { icon: "🔔", color: "#F3F4F6" };
        return (
          <View
            key={notif.id}
            style={[styles.notifCard, !notif.read && styles.notifCardUnread]}
          >
            <View style={[styles.notifIcon, { backgroundColor: cfg.color }]}>
              <Text style={styles.notifIconText}>{cfg.icon}</Text>
            </View>
            <View style={styles.notifBody}>
              <View style={styles.notifHeader}>
                <Text style={styles.notifTitle}>{notif.title}</Text>
                {!notif.read && <View style={styles.unreadDot} />}
              </View>
              <Text style={styles.notifText} numberOfLines={2}>{notif.body}</Text>
              <Text style={styles.notifDate}>
                {new Date(notif.createdAt).toLocaleDateString("fr-FR", {
                  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                })}
              </Text>
            </View>
          </View>
        );
      })}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#F9F9F9" },
  content: { paddingBottom: 48 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    backgroundColor: "#fff", paddingHorizontal: 24,
    paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  title: { fontSize: 22, fontWeight: "800", color: "#111" },
  badge: {
    backgroundColor: KOFI_RED, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 4,
  },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "600" },

  emptyState: { alignItems: "center", paddingTop: 80, paddingHorizontal: 40 },
  emptyIcon: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#333", marginBottom: 8 },
  emptySub: { fontSize: 14, color: "#888", textAlign: "center", lineHeight: 20 },

  notifCard: {
    flexDirection: "row", backgroundColor: "#fff",
    marginHorizontal: 16, marginTop: 10, borderRadius: 14,
    padding: 14, shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05,
    shadowRadius: 4, elevation: 1,
  },
  notifCardUnread: { borderLeftWidth: 3, borderLeftColor: KOFI_RED },
  notifIcon: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: "center", alignItems: "center", marginRight: 12,
  },
  notifIconText: { fontSize: 20 },
  notifBody: { flex: 1 },
  notifHeader: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  notifTitle: { fontSize: 14, fontWeight: "700", color: "#111", flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: KOFI_RED },
  notifText: { fontSize: 13, color: "#555", lineHeight: 18, marginBottom: 6 },
  notifDate: { fontSize: 11, color: "#aaa" },
});
