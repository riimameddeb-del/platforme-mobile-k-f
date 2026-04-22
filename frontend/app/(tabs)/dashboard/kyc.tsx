import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, StyleSheet, Linking,
} from "react-native";
import { getApi } from "../../../lib/api";

const KOFI_RED = "#FF5E5B";

type KycStatus = "not_started" | "pending" | "approved" | "rejected";

export default function KYCScreen() {
  const [loading, setLoading] = useState(false);
  const [fetchingStatus, setFetchingStatus] = useState(true);
  const [kycStatus, setKycStatus] = useState<KycStatus>("not_started");
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const api = getApi();
        const res = await api.get("/kyc/status");
        if (res.data?.status) setKycStatus(res.data.status);
      } catch {
        // Keep default "not_started" state silently
      } finally {
        setFetchingStatus(false);
      }
    };
    fetchStatus();
  }, []);

  const handleInitiateKYC = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const api = getApi();
      const response = await api.post("/kyc/initiate");
      const url = response.data?.verificationUrl;
      if (url) {
        await Linking.openURL(url);
      }
      setKycStatus("pending");
      setMsg({ text: "✓ Vérification initiée. Suivez les instructions dans votre navigateur.", ok: true });
    } catch (error: any) {
      setMsg({ text: error.response?.data?.error?.message || "Erreur lors de l'initiation de la vérification.", ok: false });
    } finally {
      setLoading(false);
    }
  };

  const STATUS_CONFIG: Record<KycStatus, { label: string; icon: string; bg: string; color: string }> = {
    not_started: { label: "Non commencé",  icon: "🪪", bg: "#EFF8FF", color: "#1D4ED8" },
    pending:     { label: "En attente",    icon: "⏳", bg: "#FFFBEB", color: "#92400E" },
    approved:    { label: "Approuvé",      icon: "✅", bg: "#F0FDF4", color: "#166534" },
    rejected:    { label: "Refusé",        icon: "❌", bg: "#FEF2F2", color: "#DC2626" },
  };

  const cfg = STATUS_CONFIG[kycStatus];

  if (fetchingStatus) {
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
        <Text style={styles.title}>Vérification d'identité</Text>
      </View>

      {/* Info card */}
      <View style={styles.infoCard}>
        <Text style={styles.infoIcon}>🔒</Text>
        <Text style={styles.infoTitle}>Pourquoi vérifier mon identité ?</Text>
        <Text style={styles.infoText}>
          La vérification KYC est requise pour débloquer les retraits et augmenter vos limites de transaction. 
          Vos données sont traitées de manière sécurisée.
        </Text>
      </View>

      {/* Status */}
      <View style={[styles.statusCard, { backgroundColor: cfg.bg }]}>
        <Text style={styles.statusIcon}>{cfg.icon}</Text>
        <View style={styles.statusInfo}>
          <Text style={styles.statusLabel}>Statut actuel</Text>
          <Text style={[styles.statusValue, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
      </View>

      {/* Message */}
      {msg && (
        <View style={[styles.msgBox, { backgroundColor: msg.ok ? "#F0FDF4" : "#FEF2F2" }]}>
          <Text style={[styles.msgText, { color: msg.ok ? "#166534" : "#DC2626" }]}>{msg.text}</Text>
        </View>
      )}

      {/* Steps */}
      {kycStatus === "not_started" && (
        <View style={styles.stepsCard}>
          <Text style={styles.stepsTitle}>Comment ça marche</Text>
          {[
            { step: "1", text: "Cliquez sur \"Démarrer la vérification\"" },
            { step: "2", text: "Prenez une photo de votre pièce d'identité" },
            { step: "3", text: "Prenez un selfie pour confirmer votre identité" },
            { step: "4", text: "Attendez la validation (quelques minutes)" },
          ].map(({ step, text }) => (
            <View key={step} style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{step}</Text>
              </View>
              <Text style={styles.stepText}>{text}</Text>
            </View>
          ))}
        </View>
      )}

      {/* CTA */}
      {kycStatus !== "approved" && (
        <TouchableOpacity
          style={[
            styles.ctaBtn,
            (loading || kycStatus === "pending") && styles.ctaBtnDisabled,
          ]}
          onPress={handleInitiateKYC}
          disabled={loading || kycStatus === "pending"}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={styles.ctaBtnText}>
                {kycStatus === "pending" ? "⏳ Vérification en cours..." : "Démarrer la vérification"}
              </Text>}
        </TouchableOpacity>
      )}

      {kycStatus === "approved" && (
        <View style={styles.approvedBanner}>
          <Text style={styles.approvedText}>✅ Votre identité a été vérifiée avec succès. Vous pouvez maintenant effectuer des retraits.</Text>
        </View>
      )}

      {kycStatus === "rejected" && (
        <View style={styles.rejectedBanner}>
          <Text style={styles.rejectedText}>❌ Votre vérification a été refusée. Veuillez réessayer avec des documents valides.</Text>
        </View>
      )}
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
  title: { fontSize: 22, fontWeight: "800", color: "#111" },

  infoCard: {
    backgroundColor: "#EFF8FF", margin: 16, borderRadius: 14, padding: 16,
  },
  infoIcon: { fontSize: 28, marginBottom: 8 },
  infoTitle: { fontSize: 15, fontWeight: "700", color: "#1D4ED8", marginBottom: 6 },
  infoText: { fontSize: 13, color: "#1E40AF", lineHeight: 18 },

  statusCard: {
    flexDirection: "row", alignItems: "center",
    marginHorizontal: 16, borderRadius: 14, padding: 16, gap: 14,
  },
  statusIcon: { fontSize: 32 },
  statusInfo: {},
  statusLabel: { fontSize: 12, color: "#888", marginBottom: 2 },
  statusValue: { fontSize: 16, fontWeight: "700" },

  msgBox: { marginHorizontal: 16, marginTop: 12, borderRadius: 10, padding: 12 },
  msgText: { fontSize: 14, fontWeight: "500" },

  stepsCard: {
    backgroundColor: "#fff", margin: 16, borderRadius: 14, padding: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  stepsTitle: { fontSize: 15, fontWeight: "700", color: "#111", marginBottom: 14 },
  stepRow: { flexDirection: "row", alignItems: "center", marginBottom: 12, gap: 12 },
  stepBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: KOFI_RED, justifyContent: "center", alignItems: "center",
  },
  stepBadgeText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  stepText: { fontSize: 14, color: "#374151", flex: 1 },

  ctaBtn: {
    backgroundColor: KOFI_RED, marginHorizontal: 16, marginTop: 16,
    borderRadius: 25, paddingVertical: 14, alignItems: "center",
  },
  ctaBtnDisabled: { backgroundColor: "#ccc" },
  ctaBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },

  approvedBanner: {
    backgroundColor: "#F0FDF4", marginHorizontal: 16, marginTop: 16,
    borderRadius: 14, padding: 16,
  },
  approvedText: { fontSize: 14, color: "#166534", lineHeight: 20 },

  rejectedBanner: {
    backgroundColor: "#FEF2F2", marginHorizontal: 16, marginTop: 16,
    borderRadius: 14, padding: 16,
  },
  rejectedText: { fontSize: 14, color: "#DC2626", lineHeight: 20 },
});
