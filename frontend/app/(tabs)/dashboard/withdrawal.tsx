import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  Alert, ActivityIndicator, StyleSheet,
} from "react-native";
import { getApi } from "../../../lib/api";

const KOFI_RED = "#FF5E5B";

interface WithdrawalData {
  availableBalance: number;
  pendingWithdrawals: number;
}

const DEMO_WITHDRAWAL_DATA: WithdrawalData = {
  availableBalance: 312.80,
  pendingWithdrawals: 0,
};

export default function WithdrawalScreen() {
  const [amount, setAmount] = useState("");
  const [iban, setIban] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState<WithdrawalData>(DEMO_WITHDRAWAL_DATA);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const api = getApi();
        const response = await api.get("/withdrawals/me");
        if (response.data) setData(response.data);
      } catch {
        // Keep demo data silently
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRequestWithdrawal = async () => {
    setMsg(null);
    if (!amount || !iban) {
      setMsg({ text: "Veuillez remplir tous les champs.", ok: false });
      return;
    }
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0) {
      setMsg({ text: "Montant invalide.", ok: false });
      return;
    }
    setSubmitting(true);
    try {
      const api = getApi();
      await api.post("/withdrawals", { amount: parsed, iban });
      setMsg({ text: "✓ Demande de retrait envoyée avec succès !", ok: true });
      setAmount("");
      setIban("");
    } catch (error: any) {
      setMsg({ text: error.response?.data?.error?.message || "Erreur lors de la demande.", ok: false });
    } finally {
      setSubmitting(false);
    }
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Retrait</Text>
      </View>

      {/* Balance cards */}
      <View style={styles.balanceRow}>
        <View style={[styles.balanceCard, { backgroundColor: "#F0FDF4" }]}>
          <Text style={styles.balanceLabel}>Solde disponible</Text>
          <Text style={styles.balanceValue}>{data.availableBalance.toFixed(2)} €</Text>
        </View>
        <View style={[styles.balanceCard, { backgroundColor: "#FFFBEB" }]}>
          <Text style={styles.balanceLabel}>En attente</Text>
          <Text style={styles.balanceValue}>{data.pendingWithdrawals.toFixed(2)} €</Text>
        </View>
      </View>

      {/* Form */}
      <View style={styles.formCard}>
        <Text style={styles.formTitle}>Nouvelle demande de retrait</Text>

        {msg && (
          <View style={[styles.msgBox, { backgroundColor: msg.ok ? "#F0FDF4" : "#FEF2F2" }]}>
            <Text style={[styles.msgText, { color: msg.ok ? "#166534" : "#DC2626" }]}>{msg.text}</Text>
          </View>
        )}

        <Text style={styles.label}>Montant (€)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 50.00"
          placeholderTextColor="#9ca3af"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          editable={!submitting}
        />

        <Text style={styles.label}>IBAN</Text>
        <TextInput
          style={styles.input}
          placeholder="FR76 XXXX XXXX XXXX XXXX XXXX XXX"
          placeholderTextColor="#9ca3af"
          value={iban}
          onChangeText={setIban}
          autoCapitalize="characters"
          editable={!submitting}
        />

        <Text style={styles.hint}>
          Le virement sera traité sous 3 à 5 jours ouvrés après validation.
        </Text>

        <TouchableOpacity
          style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
          onPress={handleRequestWithdrawal}
          disabled={submitting}
          activeOpacity={0.85}
        >
          {submitting
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={styles.submitBtnText}>Demander le retrait</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#F9F9F9" },
  content: { paddingBottom: 48 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },

  header: {
    backgroundColor: "#fff", paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  backBtn: { marginBottom: 4 },
  backBtnText: { fontSize: 13, color: "#888" },
  title: { fontSize: 22, fontWeight: "800", color: "#111" },

  balanceRow: {
    flexDirection: "row", gap: 12,
    paddingHorizontal: 16, paddingTop: 16,
  },
  balanceCard: {
    flex: 1, borderRadius: 14, padding: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  balanceLabel: { fontSize: 12, color: "#888", marginBottom: 4 },
  balanceValue: { fontSize: 22, fontWeight: "800", color: "#111" },

  formCard: {
    backgroundColor: "#fff", margin: 16, borderRadius: 16, padding: 20,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  formTitle: { fontSize: 16, fontWeight: "700", color: "#111", marginBottom: 16 },
  msgBox: { borderRadius: 10, padding: 12, marginBottom: 14 },
  msgText: { fontSize: 14, fontWeight: "500" },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: "#111", backgroundColor: "#f9fafb",
  },
  hint: { fontSize: 12, color: "#9ca3af", marginTop: 12, lineHeight: 16 },
  submitBtn: {
    backgroundColor: KOFI_RED, borderRadius: 25,
    paddingVertical: 14, alignItems: "center", marginTop: 20,
  },
  submitBtnDisabled: { backgroundColor: "#ccc" },
  submitBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
