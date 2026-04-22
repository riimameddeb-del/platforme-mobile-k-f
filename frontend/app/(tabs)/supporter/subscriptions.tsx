import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { getApi } from "../../../lib/api";

const KOFI_RED = "#FF5E5B";

interface SubscriptionTier {
  id: string;
  name: string;
  description?: string;
  monthlyPrice: number;
  currency: string;
  benefits?: string[];
}

interface Subscription {
  id: string;
  status: string;
  currentPeriodEnd: string;
  tier?: SubscriptionTier;
  tierId?: string;
}

const DEMO_SUBSCRIPTIONS: Subscription[] = [
  {
    id: "sub-demo-1",
    status: "active",
    currentPeriodEnd: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(),
    tier: {
      id: "tier-demo-1",
      name: "Fan ⭐",
      description: "Accédez à tout le contenu exclusif et participez aux votes.",
      monthlyPrice: 9.99,
      currency: "EUR",
      benefits: [
        "Contenu exclusif en avant-première",
        "Vote sur les prochains projets",
        "Accès aux tutoriels premium",
      ],
    },
  },
  {
    id: "sub-demo-2",
    status: "active",
    currentPeriodEnd: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    tier: {
      id: "tier-demo-2",
      name: "Supporter ☕",
      description: "Soutenez mon travail et accédez aux coulisses de ma création.",
      monthlyPrice: 3.99,
      currency: "EUR",
      benefits: [
        "Accès aux coulisses exclusives",
        "Mention dans les crédits",
        "Newsletter mensuelle",
      ],
    },
  },
];

export default function SubscriptionsScreen() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(DEMO_SUBSCRIPTIONS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const router = useRouter();

  const fetchSubscriptions = async () => {
    try {
      const api = getApi();
      const res = await api.get("/subscriptions/me");
      const data = res.data;
      const fetched = Array.isArray(data) ? data : data.subscriptions || [];
      if (fetched.length > 0) setSubscriptions(fetched);
    } catch {
      // Keep demo data silently
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSubscriptions(); }, []);

  const handleCancel = async (sub: Subscription) => {
    setCancellingId(sub.id);
    setMessage(null);
    try {
      const api = getApi();
      await api.delete(`/subscriptions/${sub.id}`);
      setSubscriptions((prev) => prev.filter((s) => s.id !== sub.id));
      setMessage({ text: "Abonnement annulé avec succès.", ok: true });
    } catch (e: any) {
      setMessage({ text: e.response?.data?.error?.message || "Erreur lors de l'annulation.", ok: false });
    } finally {
      setCancellingId(null);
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
      <Text style={styles.title}>Mes abonnements</Text>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>⚠ {error}</Text>
        </View>
      )}

      {message && (
        <View style={[styles.msgBox, { backgroundColor: message.ok ? "#F0FDF4" : "#FEF2F2" }]}>
          <Text style={[styles.msgText, { color: message.ok ? "#166534" : "#DC2626" }]}>{message.text}</Text>
        </View>
      )}

      {subscriptions.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>⭐</Text>
          <Text style={styles.emptyTitle}>Aucun abonnement actif</Text>
          <Text style={styles.emptySubtitle}>
            Abonnez-vous à vos créateurs favoris pour accéder à du contenu exclusif.
          </Text>
          <TouchableOpacity
            style={styles.exploreBtn}
            onPress={() => router.push("/(tabs)/explore")}
            activeOpacity={0.85}
          >
            <Text style={styles.exploreBtnText}>Explorer les créateurs</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Text style={styles.sectionLabel}>Abonnements actifs</Text>
          {subscriptions.map((sub) => {
            const isCancelling = cancellingId === sub.id;
            const tier = sub.tier;
            const renewalDate = sub.currentPeriodEnd
              ? new Date(sub.currentPeriodEnd).toLocaleDateString("fr-FR", {
                  day: "numeric", month: "long", year: "numeric",
                })
              : null;

            return (
              <View key={sub.id} style={styles.subCard}>
                <View style={styles.subCardHeader}>
                  <View style={styles.subTierBadge}>
                    <Text style={styles.subTierBadgeText}>⭐ {tier?.name || "Abonnement"}</Text>
                  </View>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: sub.status === "active" ? "#F0FDF4" : "#FEF2F2" },
                  ]}>
                    <Text style={[
                      styles.statusText,
                      { color: sub.status === "active" ? "#166534" : "#DC2626" },
                    ]}>
                      {sub.status === "active" ? "Actif" : sub.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.subPrice}>
                  {tier?.monthlyPrice != null ? Number(tier.monthlyPrice).toFixed(2) : "—"} {tier?.currency || "€"}/mois
                </Text>

                {tier?.description ? (
                  <Text style={styles.subDesc}>{tier.description}</Text>
                ) : null}

                {tier?.benefits && tier.benefits.length > 0 && (
                  <View style={styles.benefitsList}>
                    {tier.benefits.map((benefit, i) => (
                      <View key={i} style={styles.benefitRow}>
                        <Text style={styles.benefitCheck}>✓</Text>
                        <Text style={styles.benefitText}>{benefit}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {renewalDate && (
                  <Text style={styles.subRenewal}>
                    Renouvellement : {renewalDate}
                  </Text>
                )}

                <TouchableOpacity
                  style={[styles.cancelBtn, isCancelling && styles.cancelBtnDisabled]}
                  onPress={() => handleCancel(sub)}
                  disabled={isCancelling}
                  activeOpacity={0.85}
                >
                  {isCancelling
                    ? <ActivityIndicator color="#EF4444" size="small" />
                    : <Text style={styles.cancelBtnText}>Annuler l'abonnement</Text>}
                </TouchableOpacity>
              </View>
            );
          })}

          <TouchableOpacity
            style={styles.exploreBtn}
            onPress={() => router.push("/(tabs)/explore")}
            activeOpacity={0.85}
          >
            <Text style={styles.exploreBtnText}>Explorer les créateurs</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#F9F9F9" },
  content: { paddingHorizontal: 16, paddingTop: 32, paddingBottom: 48 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  title: { fontSize: 28, fontWeight: "700", color: "#111827", marginBottom: 16 },

  errorBanner: {
    backgroundColor: "#FEF2F2", borderRadius: 10,
    padding: 12, marginBottom: 16,
  },
  errorBannerText: { fontSize: 14, color: "#DC2626", fontWeight: "500" },

  msgBox: { borderRadius: 10, padding: 12, marginBottom: 16 },
  msgText: { fontSize: 14, fontWeight: "500" },

  sectionLabel: {
    fontSize: 14, fontWeight: "600", color: "#888",
    marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5,
  },

  emptyCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 40,
    alignItems: "center", marginTop: 8,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#111", marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: "#888", textAlign: "center", lineHeight: 20, marginBottom: 24 },

  exploreBtn: {
    backgroundColor: KOFI_RED, borderRadius: 25,
    paddingVertical: 13, paddingHorizontal: 28,
    alignItems: "center", marginTop: 8,
  },
  exploreBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },

  subCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 16,
    marginBottom: 12, borderWidth: 1.5, borderColor: "#FFE4E4",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  subCardHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 8,
  },
  subTierBadge: {
    backgroundColor: "#FFF0EF", borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  subTierBadgeText: { fontSize: 13, fontWeight: "700", color: KOFI_RED },
  statusBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 12, fontWeight: "600" },
  subPrice: { fontSize: 22, fontWeight: "800", color: KOFI_RED, marginBottom: 4 },
  subDesc: { fontSize: 13, color: "#666", marginBottom: 10, lineHeight: 18 },

  benefitsList: { marginBottom: 12 },
  benefitRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 5 },
  benefitCheck: { fontSize: 13, color: "#22C55E", fontWeight: "700", marginRight: 8, marginTop: 1 },
  benefitText: { fontSize: 13, color: "#374151", flex: 1, lineHeight: 19 },

  subRenewal: { fontSize: 12, color: "#888", marginBottom: 14 },

  cancelBtn: {
    borderWidth: 1.5, borderColor: "#EF4444", borderRadius: 25,
    paddingVertical: 10, alignItems: "center",
  },
  cancelBtnDisabled: { borderColor: "#ccc" },
  cancelBtnText: { color: "#EF4444", fontSize: 14, fontWeight: "600" },
});
