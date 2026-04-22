import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, StyleSheet,
} from "react-native";
import { getApi } from "../../../../lib/api";

const KOFI_RED = "#FF5E5B";

interface User {
  id: string;
  email: string;
  role: string;
  suspended: boolean;
}

const DEMO_USERS: User[] = [
  { id: "u1", email: "creator@demo.com",   role: "creator",   suspended: false },
  { id: "u2", email: "supporter@demo.com", role: "supporter", suspended: false },
  { id: "u3", email: "alice@example.com",  role: "supporter", suspended: false },
  { id: "u4", email: "bob@example.com",    role: "creator",   suspended: false },
  { id: "u5", email: "clara@example.com",  role: "supporter", suspended: true  },
];

export default function AdminUsersScreen() {
  const [users, setUsers] = useState<User[]>(DEMO_USERS);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const api = getApi();
        const response = await api.get("/admin/users");
        const fetched = response.data.users || [];
        if (fetched.length > 0) setUsers(fetched);
      } catch {
        // Keep demo data silently
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleSuspend = async (userId: string) => {
    Alert.alert("Suspendre l'utilisateur", "Êtes-vous sûr ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Suspendre", style: "destructive",
        onPress: async () => {
          setActionLoading(userId);
          try {
            const api = getApi();
            await api.patch(`/admin/users/${userId}/suspend`);
            setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, suspended: true } : u));
          } catch {
            Alert.alert("Erreur", "Impossible de suspendre l'utilisateur.");
          } finally {
            setActionLoading(null);
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={KOFI_RED} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Gestion des utilisateurs</Text>
      {users.map((user) => (
        <View key={user.id} style={styles.userCard}>
          <View style={styles.userInfo}>
            <Text style={styles.userEmail}>{user.email}</Text>
            <View style={styles.metaRow}>
              <View style={[
                styles.roleBadge,
                { backgroundColor: user.role === "creator" ? "#EFF8FF" : "#F0FDF4" },
              ]}>
                <Text style={[
                  styles.roleBadgeText,
                  { color: user.role === "creator" ? "#1D4ED8" : "#166534" },
                ]}>
                  {user.role}
                </Text>
              </View>
              <View style={[
                styles.statusBadge,
                { backgroundColor: user.suspended ? "#FEF2F2" : "#F0FDF4" },
              ]}>
                <Text style={[
                  styles.statusBadgeText,
                  { color: user.suspended ? "#DC2626" : "#166534" },
                ]}>
                  {user.suspended ? "Suspendu" : "Actif"}
                </Text>
              </View>
            </View>
          </View>
          {!user.suspended && (
            <TouchableOpacity
              style={[styles.suspendBtn, actionLoading === user.id && styles.suspendBtnDisabled]}
              onPress={() => handleSuspend(user.id)}
              disabled={actionLoading === user.id}
              activeOpacity={0.85}
            >
              {actionLoading === user.id
                ? <ActivityIndicator size="small" color="#DC2626" />
                : <Text style={styles.suspendBtnText}>Suspendre</Text>}
            </TouchableOpacity>
          )}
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
  userCard: {
    backgroundColor: "#fff", borderRadius: 12, padding: 14,
    marginBottom: 10, flexDirection: "row", alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 1,
  },
  userInfo: { flex: 1 },
  userEmail: { fontSize: 14, fontWeight: "600", color: "#111", marginBottom: 6 },
  metaRow: { flexDirection: "row", gap: 6 },
  roleBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  roleBadgeText: { fontSize: 11, fontWeight: "600" },
  statusBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  statusBadgeText: { fontSize: 11, fontWeight: "600" },
  suspendBtn: {
    backgroundColor: "#FEF2F2", borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 8,
  },
  suspendBtnDisabled: { opacity: 0.5 },
  suspendBtnText: { fontSize: 12, fontWeight: "600", color: "#DC2626" },
});
