import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, StyleSheet,
} from "react-native";
import { getApi } from "../../../../lib/api";

const KOFI_RED = "#FF5E5B";

interface Withdrawal {
  id: string;
  creatorEmail: string;
  amount: number;
  status: string;
  iban: string;
}

const DEMO_WITHDRAWALS: Withdrawal[] = [
  {
    id: "w1",
    creatorEmail: "creator@demo.com",
    amount: 150.00,
    status: "pending",
    iban: "FR76 3000 6000 0112 3456 7890 189",
  },
  {
    id: "w2",
    creatorEmail: "bob@example.com",
    amount: 75.50,
    status: "approved",
    iban: "FR76 1027 8060 0001 2345 6789 012",
  },
  {
    id: "w3",
    creatorEmail: "marie@example.com",
    amount: 200.00,
    status: "pending",
    iban: "FR76 2004 1010 0505 0013 0067 606",
  },
];

export default function AdminWithdrawalsScreen() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>(DEMO_WITHDRAWALS);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    const fetchWithdrawals = async () => {
      try {
        const api = getApi();
        const response = await api.get("/admin/withdrawals");
        const fetched = response.data.withdrawals || [];
        if (fetched.length > 0) setWithdrawals(fetched);
      } catch {
        // Keep demo data silently
      } finally {
        setLoading(false);
      }
    };
    fetchWithdrawals();
  }, []);

  const handleApprove = async (withdrawalId: string) => {
    setActionLoading(withdrawalId);
    try {
      const api = getApi();
      await api.patch(`/admin/withdrawals/${withdrawalId}`, { status: "approved" });
      setWithdrawals((prev) =>
        prev.map((w) => w.id === withdrawalId ? { ...w, status: "approved" } : w)
      );
    } catch {
      Alert.alert("Erreur", "Impossible d'approuver le retrait.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (withdrawalId: string) => {
    Alert.alert("Refuser le retrait", "Êtes-vous sûr ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Refuser", style: "destructive",
        onPress: async () => {
          setActionLoading(withdrawalId);
          try {
            const api = getApi();
            await api.patch(`/admin/withdrawals/${withdrawalId}`, { status: "rejected" });
            setWithdrawals((prev) =>
              prev.map((w) => w.id === withdrawalId ? { ...w, status: "rejected" } : w)
            );
          } catch {
            Alert.alert("Erreur", "Impossible de refuser le retrait.");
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
      <Text style={styles.title}>Retraits en attente</Text>
      {withdrawals.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>Aucun retrait à traiter</Text>
        </View>
      ) : (
        withdrawals.map((withdrawal) => {
          const isPending = withdrawal.status === "pending";
          const isLoading = actionLoading === withdrawal.id;
          return (
            <View key={withdrawal.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.creatorEmail}>{withdrawal.creatorEmail}</Text>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: isPending ? "#FFFBEB" : withdrawal.status === "approved" ? "#F0FDF4" : "#FEF2F2" },
                ]}>
                  <Text style={[
                    styles.statusText,
                    { color: isPending ? "#92400E" : withdrawal.status === "approved" ? "#166534" : "#DC2626" },
                  ]}>
                    {isPending ? "En attente" : withdrawal.status === "approved" ? "Approuvé" : "Refusé"}
                  </Text>
                </View>
              </View>
              <Text style={styles.amount}>{withdrawal.amount.toFixed(2)} €</Text>
              <Text style={styles.iban}>{withdrawal.iban}</Text>
              {isPending && (
                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[styles.approveBtn, isLoading && styles.btnDisabled]}
                    onPress={() => handleApprove(withdrawal.id)}
                    disabled={isLoading}
                    activeOpacity={0.85}
                  >
                    {isLoading
                      ? <ActivityIndicator size="small" color="#fff" />
                      : <Text style={styles.approveBtnText}>✓ Approuver</Text>}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.rejectBtn, isLoading && styles.btnDisabled]}
                    onPress={() => handleReject(withdrawal.id)}
                    disabled={isLoading}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.rejectBtnText}>✕ Refuser</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#F9F9F9" },
  content: { padding: 16, paddingBottom: 48 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "800", color: "#111", marginBottom: 16 },
  emptyCard: {
    backgroundColor: "#fff", borderRadius: 14, padding: 32, alignItems: "center",
  },
  emptyText: { fontSize: 14, color: "#888" },
  card: {
    backgroundColor: "#fff", borderRadius: 14, padding: 16, marginBottom: 12,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  cardHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 8,
  },
  creatorEmail: { fontSize: 14, fontWeight: "600", color: "#111", flex: 1, marginRight: 8 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 12, fontWeight: "600" },
  amount: { fontSize: 22, fontWeight: "800", color: KOFI_RED, marginBottom: 4 },
  iban: { fontSize: 12, color: "#888", marginBottom: 12, fontFamily: "monospace" },
  actionsRow: { flexDirection: "row", gap: 10 },
  approveBtn: {
    flex: 1, backgroundColor: "#22C55E", borderRadius: 10,
    paddingVertical: 10, alignItems: "center",
  },
  approveBtnText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  rejectBtn: {
    flex: 1, backgroundColor: "#FEF2F2", borderRadius: 10,
    paddingVertical: 10, alignItems: "center",
  },
  rejectBtnText: { color: "#DC2626", fontSize: 13, fontWeight: "700" },
  btnDisabled: { opacity: 0.5 },
});
