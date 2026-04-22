import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { getApi } from "../../../lib/api";
import { useAuth } from "../../../hooks/useAuth";

const KOFI_RED = "#FF5E5B";

const DEMO_PROFILE = {
  displayName: "Marie Artiste",
  bio: "Illustratrice passionnée, je crée des univers colorés et poétiques.",
  balance: 312.80,
};

export default function SettingsScreen() {
  const [displayName, setDisplayName] = useState(DEMO_PROFILE.displayName);
  const [bio, setBio] = useState(DEMO_PROFILE.bio);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [balance, setBalance] = useState<number>(DEMO_PROFILE.balance);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const api = getApi();
        const [profileRes, withdrawalRes] = await Promise.allSettled([
          api.get("/creators/me/profile"),
          api.get("/withdrawals/me"),
        ]);
        if (profileRes.status === "fulfilled") {
          const p = profileRes.value.data;
          if (p.displayName) setDisplayName(p.displayName);
          if (p.bio) setBio(p.bio);
        }
        if (withdrawalRes.status === "fulfilled") {
          const bal = withdrawalRes.value.data?.availableBalance;
          if (bal != null) setBalance(bal);
        }
      } catch {
        // Keep demo data silently
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSaveProfile = async () => {
    setMsg(null);
    setSaving(true);
    try {
      const api = getApi();
      await api.put("/creators/me/profile", { displayName, bio });
      setMsg({ text: "✓ Profil mis à jour avec succès !", ok: true });
    } catch (e: any) {
      setMsg({ text: e.response?.data?.error?.message || "Erreur lors de la mise à jour.", ok: false });
    } finally {
      setSaving(false);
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
        <Text style={styles.title}>Paramètres</Text>
      </View>

      {msg && (
        <View style={[styles.msgBox, { backgroundColor: msg.ok ? "#F0FDF4" : "#FEF2F2" }]}>
          <Text style={[styles.msgText, { color: msg.ok ? "#166534" : "#DC2626" }]}>{msg.text}</Text>
        </View>
      )}

      {/* Profile section */}
      <Text style={styles.sectionTitle}>👤 Profil public</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Nom affiché</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Marie Artiste"
          placeholderTextColor="#9ca3af"
          value={displayName}
          onChangeText={setDisplayName}
          editable={!saving}
        />
        <Text style={styles.label}>Bio</Text>
        <TextInput
          style={[styles.input, styles.inputMultiline]}
          placeholder="Parlez de vous à vos supporters..."
          placeholderTextColor="#9ca3af"
          value={bio}
          onChangeText={setBio}
          multiline
          numberOfLines={4}
          editable={!saving}
        />
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.btnDisabled]}
          onPress={handleSaveProfile}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={styles.saveBtnText}>💾 Enregistrer le profil</Text>}
        </TouchableOpacity>
      </View>

      {/* Account info */}
      <Text style={styles.sectionTitle}>📧 Compte</Text>
      <View style={styles.card}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{user?.email}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Rôle</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>👑 Créateur</Text>
          </View>
        </View>
        <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.infoLabel}>Email vérifié</Text>
          <Text style={[styles.infoValue, { color: user?.emailVerified ? "#166534" : "#DC2626" }]}>
            {user?.emailVerified ? "✓ Vérifié" : "✗ Non vérifié"}
          </Text>
        </View>
      </View>

      {/* Withdrawal section */}
      <Text style={styles.sectionTitle}>💰 Revenus & Retraits</Text>
      <View style={styles.card}>
        <View style={styles.balanceRow}>
          <View>
            <Text style={styles.balanceLabel}>Solde disponible</Text>
            <Text style={styles.balanceValue}>{balance.toFixed(2)} €</Text>
          </View>
          <Text style={styles.balanceIcon}>💳</Text>
        </View>
        <TouchableOpacity
          style={styles.withdrawBtn}
          onPress={() => router.push("/(tabs)/dashboard/withdrawal")}
          activeOpacity={0.85}
        >
          <Text style={styles.withdrawBtnText}>Demander un retrait →</Text>
        </TouchableOpacity>
      </View>

      {/* KYC */}
      <Text style={styles.sectionTitle}>🪪 Vérification d'identité</Text>
      <View style={styles.card}>
        <Text style={styles.kycDesc}>
          Vérifiez votre identité pour débloquer les retraits et augmenter vos limites.
        </Text>
        <TouchableOpacity
          style={styles.kycBtn}
          onPress={() => router.push("/(tabs)/dashboard/kyc")}
          activeOpacity={0.85}
        >
          <Text style={styles.kycBtnText}>Vérifier mon identité →</Text>
        </TouchableOpacity>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.85}>
        <Text style={styles.logoutBtnText}>Se déconnecter</Text>
      </TouchableOpacity>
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

  msgBox: { marginHorizontal: 16, marginTop: 16, borderRadius: 10, padding: 12 },
  msgText: { fontSize: 14, fontWeight: "500" },

  sectionTitle: {
    fontSize: 14, fontWeight: "700", color: "#888",
    marginHorizontal: 16, marginTop: 24, marginBottom: 10,
    textTransform: "uppercase", letterSpacing: 0.5,
  },
  card: {
    backgroundColor: "#fff", marginHorizontal: 16,
    borderRadius: 14, padding: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 14, color: "#111", backgroundColor: "#f9fafb",
  },
  inputMultiline: { height: 90, textAlignVertical: "top" },
  saveBtn: {
    backgroundColor: KOFI_RED, borderRadius: 25,
    paddingVertical: 12, alignItems: "center", marginTop: 16,
  },
  saveBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  btnDisabled: { opacity: 0.5 },

  infoRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  infoLabel: { fontSize: 14, color: "#888" },
  infoValue: { fontSize: 14, fontWeight: "600", color: "#111" },
  roleBadge: {
    backgroundColor: "#FFF0EF", borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  roleBadgeText: { fontSize: 12, fontWeight: "700", color: KOFI_RED },

  balanceRow: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 14,
  },
  balanceLabel: { fontSize: 13, color: "#888", marginBottom: 4 },
  balanceValue: { fontSize: 28, fontWeight: "800", color: "#111" },
  balanceIcon: { fontSize: 36 },
  withdrawBtn: {
    borderWidth: 1.5, borderColor: KOFI_RED, borderRadius: 25,
    paddingVertical: 11, alignItems: "center",
  },
  withdrawBtnText: { fontSize: 14, fontWeight: "600", color: KOFI_RED },

  kycDesc: { fontSize: 13, color: "#666", lineHeight: 18, marginBottom: 14 },
  kycBtn: {
    borderWidth: 1, borderColor: "#d1d5db", borderRadius: 25,
    paddingVertical: 11, alignItems: "center",
  },
  kycBtnText: { fontSize: 14, fontWeight: "600", color: "#374151" },

  logoutBtn: {
    marginHorizontal: 16, marginTop: 24, borderRadius: 12,
    paddingVertical: 13, alignItems: "center",
    borderWidth: 1, borderColor: "#e5e7eb",
  },
  logoutBtnText: { fontSize: 14, color: "#888", fontWeight: "500" },
});
