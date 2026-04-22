import { useState } from "react";
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { getApi } from "../../../lib/api";

const KOFI_RED = "#FF5E5B";

type Visibility = "public" | "supporters_only" | "tier";

const VISIBILITY_OPTIONS: { value: Visibility; label: string; desc: string }[] = [
  { value: "public",          label: "🌍 Public",           desc: "Visible par tous" },
  { value: "supporters_only", label: "⭐ Supporters",       desc: "Abonnés uniquement" },
  { value: "tier",            label: "🔒 Membres",          desc: "Palier spécifique" },
];

export default function PostDetailScreen() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("public");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const router = useRouter();

  const handlePublish = async () => {
    setMsg(null);
    if (!title.trim() || !body.trim()) {
      setMsg({ text: "Veuillez remplir le titre et le contenu.", ok: false });
      return;
    }
    setLoading(true);
    try {
      const api = getApi();
      await api.post("/posts", { title: title.trim(), body: body.trim(), visibility });
      setMsg({ text: "✓ Publication créée avec succès !", ok: true });
      setTimeout(() => router.back(), 1500);
    } catch (e: any) {
      setMsg({ text: e.response?.data?.error?.message || "Erreur lors de la publication.", ok: false });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    setMsg(null);
    if (!title.trim()) {
      setMsg({ text: "Veuillez entrer un titre.", ok: false });
      return;
    }
    setLoading(true);
    try {
      const api = getApi();
      await api.post("/posts", { title: title.trim(), body: body.trim(), visibility, status: "draft" });
      setMsg({ text: "✓ Brouillon sauvegardé !", ok: true });
      setTimeout(() => router.back(), 1500);
    } catch (e: any) {
      setMsg({ text: e.response?.data?.error?.message || "Erreur lors de la sauvegarde.", ok: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Nouvelle publication</Text>
      </View>

      {msg && (
        <View style={[styles.msgBox, { backgroundColor: msg.ok ? "#F0FDF4" : "#FEF2F2" }]}>
          <Text style={[styles.msgText, { color: msg.ok ? "#166534" : "#DC2626" }]}>{msg.text}</Text>
        </View>
      )}

      {/* Title */}
      <Text style={styles.label}>Titre *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Mon nouveau projet artistique"
        placeholderTextColor="#9ca3af"
        value={title}
        onChangeText={setTitle}
        editable={!loading}
      />

      {/* Body */}
      <Text style={styles.label}>Contenu *</Text>
      <TextInput
        style={[styles.input, styles.inputMultiline]}
        placeholder="Partagez votre contenu avec vos supporters..."
        placeholderTextColor="#9ca3af"
        value={body}
        onChangeText={setBody}
        multiline
        numberOfLines={8}
        textAlignVertical="top"
        editable={!loading}
      />

      {/* Visibility */}
      <Text style={styles.label}>Visibilité</Text>
      <View style={styles.visibilityRow}>
        {VISIBILITY_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.visibilityBtn, visibility === opt.value && styles.visibilityBtnActive]}
            onPress={() => setVisibility(opt.value)}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={[styles.visibilityLabel, visibility === opt.value && styles.visibilityLabelActive]}>
              {opt.label}
            </Text>
            <Text style={[styles.visibilityDesc, visibility === opt.value && styles.visibilityDescActive]}>
              {opt.desc}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.draftBtn, loading && styles.btnDisabled]}
          onPress={handleSaveDraft}
          disabled={loading}
          activeOpacity={0.85}
        >
          <Text style={styles.draftBtnText}>💾 Brouillon</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.publishBtn, loading && styles.btnDisabled]}
          onPress={handlePublish}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={styles.publishBtnText}>🚀 Publier</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#fff" },
  content: { paddingBottom: 48 },

  header: {
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  backBtn: { marginBottom: 8 },
  backBtnText: { fontSize: 14, color: "#888" },
  title: { fontSize: 22, fontWeight: "800", color: "#111" },

  msgBox: { marginHorizontal: 20, marginTop: 16, borderRadius: 10, padding: 12 },
  msgText: { fontSize: 14, fontWeight: "500" },

  label: {
    fontSize: 14, fontWeight: "600", color: "#374151",
    marginHorizontal: 20, marginTop: 20, marginBottom: 8,
  },
  input: {
    marginHorizontal: 20, borderWidth: 1, borderColor: "#d1d5db",
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: "#111", backgroundColor: "#f9fafb",
  },
  inputMultiline: { height: 160, textAlignVertical: "top" },

  visibilityRow: { marginHorizontal: 20, gap: 8 },
  visibilityBtn: {
    borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10,
    padding: 12, backgroundColor: "#f9fafb",
  },
  visibilityBtnActive: { borderColor: KOFI_RED, backgroundColor: "#FFF0EF" },
  visibilityLabel: { fontSize: 14, fontWeight: "600", color: "#374151" },
  visibilityLabelActive: { color: KOFI_RED },
  visibilityDesc: { fontSize: 12, color: "#9ca3af", marginTop: 2 },
  visibilityDescActive: { color: "#FF8A88" },

  actionsRow: {
    flexDirection: "row", gap: 12,
    marginHorizontal: 20, marginTop: 28,
  },
  draftBtn: {
    flex: 1, borderWidth: 1.5, borderColor: "#d1d5db",
    borderRadius: 25, paddingVertical: 13, alignItems: "center",
  },
  draftBtnText: { fontSize: 14, fontWeight: "600", color: "#374151" },
  publishBtn: {
    flex: 2, backgroundColor: KOFI_RED,
    borderRadius: 25, paddingVertical: 13, alignItems: "center",
  },
  publishBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
  btnDisabled: { opacity: 0.5 },
});
