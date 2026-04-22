import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, StyleSheet, Alert, Modal,
  TextInput, useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { getApi } from "../../../lib/api";
import { useAuth } from "../../../hooks/useAuth";

const KOFI_RED = "#FF5E5B";

type CommissionStatus = "pending" | "accepted" | "in_progress" | "delivered" | "completed" | "rejected";

interface Commission {
  id: string;
  description: string;
  price: number;
  status: CommissionStatus;
  createdAt: string;
  supporter?: { email?: string };
  supporterId?: string;
}

const COLUMNS: { status: CommissionStatus; label: string; icon: string; color: string; bg: string }[] = [
  { status: "pending",     label: "En attente", icon: "⏳", color: "#854d0e", bg: "#fefce8" },
  { status: "accepted",    label: "Accepté",    icon: "✅", color: "#1d4ed8", bg: "#eff6ff" },
  { status: "in_progress", label: "En cours",   icon: "🎨", color: "#7e22ce", bg: "#fdf4ff" },
  { status: "delivered",   label: "Livré",      icon: "📦", color: "#c2410c", bg: "#fff7ed" },
];

const NEXT_STATUS: Partial<Record<CommissionStatus, CommissionStatus>> = {
  pending:     "accepted",
  accepted:    "in_progress",
  in_progress: "delivered",
  delivered:   "completed",
};

const NEXT_LABEL: Partial<Record<CommissionStatus, string>> = {
  pending:     "Accepter",
  accepted:    "Démarrer",
  in_progress: "Livrer",
  delivered:   "Terminer",
};

const DEMO_COMMISSIONS: Commission[] = [
  {
    id: "c1",
    description: "Portrait numérique de ma famille",
    price: 150,
    status: "pending",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    supporter: { email: "alice@example.com" },
  },
  {
    id: "c2",
    description: "Logo pour mon association",
    price: 80,
    status: "accepted",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    supporter: { email: "bob@example.com" },
  },
  {
    id: "c3",
    description: "Illustration couverture livre",
    price: 200,
    status: "in_progress",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    supporter: { email: "clara@example.com" },
  },
];

export default function CommissionsScreen() {
  const [commissions, setCommissions] = useState<Commission[]>(DEMO_COMMISSIONS);
  const [loading, setLoading] = useState(true);
  const [selectedCommission, setSelectedCommission] = useState<Commission | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [newRequestVisible, setNewRequestVisible] = useState(false);
  const [newDesc, setNewDesc] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newCreatorSlug, setNewCreatorSlug] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const router = useRouter(); // FIX 1: router était utilisé mais jamais initialisé

  useEffect(() => {
    const fetchCommissions = async () => {
      try {
        const api = getApi();
        const response = await api.get("/commissions");
        const fetched = response.data.commissions || [];
        if (fetched.length > 0) setCommissions(fetched);
      } catch {
        // Keep demo data silently
      } finally {
        setLoading(false);
      }
    };
    fetchCommissions();
  }, []);

  const handleTransition = async (id: string, nextStatus: CommissionStatus) => {
    try {
      const api = getApi();
      await api.patch(`/commissions/${id}/status`, { status: nextStatus });
      setCommissions((prev) => prev.map((c) => c.id === id ? { ...c, status: nextStatus } : c));
      if (selectedCommission?.id === id) {
        setSelectedCommission((prev) => prev ? { ...prev, status: nextStatus } : prev);
      }
    } catch {
      Alert.alert("Erreur", "Impossible de mettre à jour le statut");
    }
  };

  const handleReject = (id: string) => {
    Alert.alert("Refuser la commission", "Êtes-vous sûr de vouloir refuser cette commission ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Refuser", style: "destructive", onPress: () => handleTransition(id, "rejected") },
    ]);
  };

  const handleNewRequest = async () => {
    if (!newDesc.trim() || !newPrice || !newCreatorSlug.trim()) {
      setSubmitMsg({ text: "Veuillez remplir tous les champs.", ok: false });
      return;
    }
    setSubmitting(true);
    setSubmitMsg(null);
    try {
      const api = getApi();
      const res = await api.post("/commissions", {
        creatorSlug: newCreatorSlug.trim(),
        description: newDesc.trim(),
        price: parseFloat(newPrice),
        currency: "EUR",
      });
      setCommissions((prev) => [res.data, ...prev]);
      setNewRequestVisible(false);
      setNewDesc(""); setNewPrice(""); setNewCreatorSlug("");
      setSubmitMsg({ text: "Demande envoyée !", ok: true });
    } catch (e: any) {
      setSubmitMsg({ text: e.response?.data?.error?.message || "Erreur lors de l'envoi.", ok: false });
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

  // FIX 2: suppression des variables next/nextLabel non utilisées dans renderCard
  const renderCard = (commission: Commission) => {
    return (
      <TouchableOpacity
        key={commission.id}
        style={styles.kanbanCard}
        onPress={() => { setSelectedCommission(commission); setDetailVisible(true); }}
        activeOpacity={0.85}
      >
        <Text style={styles.cardDesc} numberOfLines={2}>{commission.description}</Text>
        <Text style={styles.cardPrice}>{commission.price.toFixed(2)} €</Text>
        {commission.supporter?.email && (
          <Text style={styles.cardSupporter}>👤 {commission.supporter.email.split("@")[0]}</Text>
        )}
        <Text style={styles.cardDate}>{new Date(commission.createdAt).toLocaleDateString("fr-FR")}</Text>
      </TouchableOpacity>
    );
  };

  const renderColumn = (col: typeof COLUMNS[0]) => {
    const items = commissions.filter((c) => c.status === col.status);
    return (
      <View key={col.status} style={[styles.kanbanColumn, isWide && styles.kanbanColumnWide]}>
        <View style={[styles.columnHeader, { backgroundColor: col.bg }]}>
          <Text style={styles.columnIcon}>{col.icon}</Text>
          <Text style={[styles.columnLabel, { color: col.color }]}>{col.label}</Text>
          <View style={[styles.columnCount, { backgroundColor: col.color }]}>
            <Text style={styles.columnCountText}>{items.length}</Text>
          </View>
        </View>
        {items.length === 0 ? (
          <View style={styles.columnEmpty}>
            <Text style={styles.columnEmptyText}>Aucune commission</Text>
          </View>
        ) : (
          items.map(renderCard)
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Retour</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Commissions</Text>
        </View>
        <TouchableOpacity
          style={styles.newBtn}
          onPress={() => setNewRequestVisible(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.newBtnText}>+ Nouvelle demande</Text>
        </TouchableOpacity>
      </View>

      {/* Kanban board */}
      <ScrollView
        horizontal={isWide}
        style={styles.boardScroll}
        contentContainerStyle={[styles.boardContent, isWide && styles.boardContentWide]}
      >
        {COLUMNS.map(renderColumn)}
      </ScrollView>

      {/* Detail modal */}
      <Modal
        visible={detailVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {selectedCommission && (() => {
              const col = COLUMNS.find((c) => c.status === selectedCommission.status);
              const next = NEXT_STATUS[selectedCommission.status];
              const nextLabel = NEXT_LABEL[selectedCommission.status];
              return (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Détail de la commission</Text>
                    <TouchableOpacity onPress={() => setDetailVisible(false)}>
                      <Text style={styles.modalClose}>✕</Text>
                    </TouchableOpacity>
                  </View>
                  {col && (
                    <View style={[styles.statusBadge, { backgroundColor: col.bg }]}>
                      <Text style={styles.statusBadgeIcon}>{col.icon}</Text>
                      <Text style={[styles.statusBadgeText, { color: col.color }]}>{col.label}</Text>
                    </View>
                  )}
                  <Text style={styles.modalDesc}>{selectedCommission.description}</Text>
                  <Text style={styles.modalPrice}>{selectedCommission.price.toFixed(2)} €</Text>
                  {selectedCommission.supporter?.email && (
                    <Text style={styles.modalSupporter}>👤 {selectedCommission.supporter.email}</Text>
                  )}
                  <Text style={styles.modalDate}>
                    Créée le {new Date(selectedCommission.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                  </Text>
                  <View style={styles.modalActions}>
                    {next && nextLabel && (
                      <TouchableOpacity
                        style={styles.advanceBtn}
                        onPress={() => handleTransition(selectedCommission.id, next)}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.advanceBtnText}>→ {nextLabel}</Text>
                      </TouchableOpacity>
                    )}
                    {selectedCommission.status === "pending" && (
                      <TouchableOpacity
                        style={styles.rejectBtn}
                        onPress={() => { setDetailVisible(false); handleReject(selectedCommission.id); }}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.rejectBtnText}>Refuser</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </>
              );
            })()}
          </View>
        </View>
      </Modal>

      {/* New request modal */}
      <Modal
        visible={newRequestVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setNewRequestVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nouvelle demande</Text>
              <TouchableOpacity onPress={() => setNewRequestVisible(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            {submitMsg && (
              <View style={[styles.msgBox, { backgroundColor: submitMsg.ok ? "#F0FDF4" : "#FEF2F2" }]}>
                <Text style={[styles.msgText, { color: submitMsg.ok ? "#166534" : "#DC2626" }]}>{submitMsg.text}</Text>
              </View>
            )}
            <Text style={styles.fieldLabel}>Créateur (slug)</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: marie-art"
              placeholderTextColor="#9ca3af"
              value={newCreatorSlug}
              onChangeText={setNewCreatorSlug}
              autoCapitalize="none"
            />
            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="Décrivez votre demande..."
              placeholderTextColor="#9ca3af"
              value={newDesc}
              onChangeText={setNewDesc}
              multiline
              numberOfLines={4}
            />
            <Text style={styles.fieldLabel}>Budget (€)</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: 50"
              placeholderTextColor="#9ca3af"
              value={newPrice}
              onChangeText={setNewPrice}
              keyboardType="numeric"
            />
            <TouchableOpacity
              style={[styles.confirmBtn, submitting && styles.confirmBtnDisabled]}
              onPress={handleNewRequest}
              disabled={submitting}
              activeOpacity={0.85}
            >
              {submitting ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.confirmBtnText}>Envoyer la demande</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9F9F9" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  // FIX 3: suppression du bloc topBar dupliqué avec accolade orpheline
  topBar: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: "#fff", paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  topBarLeft: { flex: 1 },
  backBtn: { marginBottom: 4 },
  backBtnText: { fontSize: 13, color: "#888" },
  title: { fontSize: 22, fontWeight: "800", color: "#111" },
  newBtn: {
    backgroundColor: KOFI_RED, borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  newBtnText: { color: "#fff", fontSize: 13, fontWeight: "700" },

  boardScroll: { flex: 1 },
  boardContent: { padding: 12, gap: 12 },
  boardContentWide: { flexDirection: "row", alignItems: "flex-start" },

  kanbanColumn: {
    backgroundColor: "#fff", borderRadius: 14,
    overflow: "hidden", marginBottom: 4,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  kanbanColumnWide: { width: 240, flexShrink: 0 },
  columnHeader: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 14, paddingVertical: 10, gap: 6,
  },
  columnIcon: { fontSize: 16 },
  columnLabel: { fontSize: 14, fontWeight: "700", flex: 1 },
  columnCount: {
    borderRadius: 10, minWidth: 22, height: 22,
    justifyContent: "center", alignItems: "center", paddingHorizontal: 6,
  },
  columnCountText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  columnEmpty: { padding: 16, alignItems: "center" },
  columnEmptyText: { fontSize: 12, color: "#aaa" },

  kanbanCard: {
    margin: 8, marginTop: 0, backgroundColor: "#f9fafb",
    borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: "#f0f0f0",
  },
  cardDesc: { fontSize: 13, color: "#374151", lineHeight: 18, marginBottom: 6 },
  cardPrice: { fontSize: 16, fontWeight: "700", color: "#111", marginBottom: 4 },
  cardSupporter: { fontSize: 11, color: "#888", marginBottom: 2 },
  cardDate: { fontSize: 11, color: "#aaa" },

  modalOverlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#111" },
  modalClose: { fontSize: 18, color: "#aaa", padding: 4 },
  statusBadge: {
    flexDirection: "row", alignItems: "center",
    alignSelf: "flex-start", borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5, gap: 4, marginBottom: 12,
  },
  statusBadgeIcon: { fontSize: 14 },
  statusBadgeText: { fontSize: 13, fontWeight: "600" },
  modalDesc: { fontSize: 15, color: "#374151", lineHeight: 22, marginBottom: 10 },
  modalPrice: { fontSize: 24, fontWeight: "800", color: "#111", marginBottom: 8 },
  modalSupporter: { fontSize: 13, color: "#888", marginBottom: 4 },
  modalDate: { fontSize: 12, color: "#aaa", marginBottom: 16 },
  modalActions: { flexDirection: "row", gap: 10 },
  advanceBtn: {
    flex: 1, backgroundColor: KOFI_RED, borderRadius: 10,
    paddingVertical: 12, alignItems: "center",
  },
  advanceBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  rejectBtn: {
    backgroundColor: "#fef2f2", borderRadius: 10,
    paddingVertical: 12, paddingHorizontal: 16, alignItems: "center",
  },
  rejectBtnText: { color: "#dc2626", fontSize: 14, fontWeight: "600" },

  fieldLabel: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 14, color: "#111", backgroundColor: "#f9fafb",
  },
  inputMultiline: { height: 90, textAlignVertical: "top" },
  confirmBtn: {
    backgroundColor: KOFI_RED, borderRadius: 25,
    paddingVertical: 14, alignItems: "center", marginTop: 16,
  },
  confirmBtnDisabled: { backgroundColor: "#ccc" },
  confirmBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  msgBox: { borderRadius: 8, padding: 10, marginBottom: 8 },
  msgText: { fontSize: 13, fontWeight: "500" },
});
