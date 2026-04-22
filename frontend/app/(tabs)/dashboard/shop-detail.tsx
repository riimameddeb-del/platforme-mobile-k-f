import { useState } from "react";
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { getApi } from "../../../lib/api";

const KOFI_RED = "#FF5E5B";

type ProductType = "digital" | "physical";

export default function ShopDetailScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [type, setType] = useState<ProductType>("digital");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const router = useRouter();

  const handleCreateProduct = async () => {
    setMsg(null);
    if (!title.trim() || !price) {
      setMsg({ text: "Veuillez remplir le titre et le prix.", ok: false });
      return;
    }
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setMsg({ text: "Prix invalide.", ok: false });
      return;
    }

    setLoading(true);
    try {
      const api = getApi();
      await api.post("/products", {
        title: title.trim(),
        description: description.trim(),
        price: parsedPrice,
        stock: parseInt(stock) || (type === "digital" ? 999 : 0),
        type,
        available: true,
      });
      setMsg({ text: "✓ Produit créé avec succès !", ok: true });
      setTimeout(() => router.back(), 1500);
    } catch (error: any) {
      setMsg({ text: error.response?.data?.error?.message || "Erreur lors de la création.", ok: false });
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
        <Text style={styles.title}>Nouveau produit</Text>
      </View>

      {msg && (
        <View style={[styles.msgBox, { backgroundColor: msg.ok ? "#F0FDF4" : "#FEF2F2" }]}>
          <Text style={[styles.msgText, { color: msg.ok ? "#166534" : "#DC2626" }]}>{msg.text}</Text>
        </View>
      )}

      <Text style={styles.label}>Titre *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Pack de brushes Procreate"
        placeholderTextColor="#9ca3af"
        value={title}
        onChangeText={setTitle}
        editable={!loading}
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.inputMultiline]}
        placeholder="Décrivez votre produit..."
        placeholderTextColor="#9ca3af"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        editable={!loading}
      />

      <Text style={styles.label}>Prix (€) *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: 9.99"
        placeholderTextColor="#9ca3af"
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
        editable={!loading}
      />

      <Text style={styles.label}>Type</Text>
      <View style={styles.typeRow}>
        {(["digital", "physical"] as ProductType[]).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.typeBtn, type === t && styles.typeBtnActive]}
            onPress={() => setType(t)}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={[styles.typeBtnText, type === t && styles.typeBtnTextActive]}>
              {t === "digital" ? "📥 Numérique" : "📦 Physique"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {type === "physical" && (
        <>
          <Text style={styles.label}>Stock</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 10"
            placeholderTextColor="#9ca3af"
            value={stock}
            onChangeText={setStock}
            keyboardType="number-pad"
            editable={!loading}
          />
        </>
      )}

      <TouchableOpacity
        style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
        onPress={handleCreateProduct}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading
          ? <ActivityIndicator color="#fff" size="small" />
          : <Text style={styles.submitBtnText}>Créer le produit</Text>}
      </TouchableOpacity>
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
  inputMultiline: { height: 100, textAlignVertical: "top" },

  typeRow: { flexDirection: "row", gap: 10, marginHorizontal: 20 },
  typeBtn: {
    flex: 1, borderWidth: 1, borderColor: "#d1d5db",
    borderRadius: 10, paddingVertical: 12, alignItems: "center",
    backgroundColor: "#f9fafb",
  },
  typeBtnActive: { borderColor: KOFI_RED, backgroundColor: "#FFF0EF" },
  typeBtnText: { fontSize: 14, fontWeight: "600", color: "#374151" },
  typeBtnTextActive: { color: KOFI_RED },

  submitBtn: {
    backgroundColor: KOFI_RED, marginHorizontal: 20, marginTop: 28,
    borderRadius: 25, paddingVertical: 14, alignItems: "center",
  },
  submitBtnDisabled: { backgroundColor: "#ccc" },
  submitBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
