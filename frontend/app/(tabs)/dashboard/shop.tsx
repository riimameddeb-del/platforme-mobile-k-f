import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, StyleSheet, Alert, Modal,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { getApi } from "../../../lib/api";

const KOFI_RED = "#FF5E5B";

interface Product {
  id: string;
  title: string;
  description?: string;
  price: number;
  type: "digital" | "physical";
  stock: number;
  available: boolean;
}

const DEMO_PRODUCTS: Product[] = [
  {
    id: "demo-1",
    title: "Pack de brushes Procreate",
    description: "50 brushes professionnels pour Procreate",
    price: 12.99,
    type: "digital",
    stock: 999,
    available: true,
  },
  {
    id: "demo-2",
    title: "Print A3 signé",
    description: "Impression haute qualité sur papier mat 300g",
    price: 35.00,
    type: "physical",
    stock: 10,
    available: true,
  },
  {
    id: "demo-3",
    title: "Tutoriel vidéo — Aquarelle",
    description: "2h de formation complète sur la technique aquarelle",
    price: 24.99,
    type: "digital",
    stock: 999,
    available: true,
  },
];

const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  digital:  { bg: "#eff6ff", text: "#1d4ed8" },
  physical: { bg: "#f0fdf4", text: "#166534" },
};

type FormMode = "add" | "edit";

export default function ShopScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("add");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  // Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [type, setType] = useState<"digital" | "physical">("digital");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const api = getApi();
        const response = await api.get("/products");
        const fetched = response.data.products || [];
        setProducts(fetched.length > 0 ? fetched : DEMO_PRODUCTS);
      } catch {
        setProducts(DEMO_PRODUCTS);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setFormMode("add");
    setEditingProduct(null);
    setTitle(""); setDescription(""); setPrice(""); setStock(""); setType("digital");
    setMsg(null);
    setModalVisible(true);
  };

  const openEditModal = (product: Product) => {
    setFormMode("edit");
    setEditingProduct(product);
    setTitle(product.title);
    setDescription(product.description || "");
    setPrice(product.price.toString());
    setStock(product.stock.toString());
    setType(product.type);
    setMsg(null);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    setMsg(null);
    if (!title.trim() || !price) {
      setMsg({ text: "Titre et prix sont obligatoires.", ok: false });
      return;
    }
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setMsg({ text: "Prix invalide.", ok: false });
      return;
    }
    setSubmitting(true);
    try {
      const api = getApi();
      const payload = {
        title: title.trim(),
        description: description.trim(),
        price: parsedPrice,
        stock: parseInt(stock) || 0,
        type,
        available: true,
      };

      if (formMode === "add") {
        const res = await api.post("/products", payload);
        setProducts((prev) => [res.data, ...prev.filter((p) => !p.id.startsWith("demo-"))]);
        setMsg({ text: "✓ Produit ajouté !", ok: true });
      } else if (editingProduct) {
        if (editingProduct.id.startsWith("demo-")) {
          // Update demo product locally
          setProducts((prev) => prev.map((p) =>
            p.id === editingProduct.id ? { ...p, ...payload } : p
          ));
        } else {
          await api.put(`/products/${editingProduct.id}`, payload);
          setProducts((prev) => prev.map((p) =>
            p.id === editingProduct.id ? { ...p, ...payload } : p
          ));
        }
        setMsg({ text: "✓ Produit mis à jour !", ok: true });
      }
      setTimeout(() => setModalVisible(false), 1200);
    } catch (e: any) {
      setMsg({ text: e.response?.data?.error?.message || "Erreur lors de la sauvegarde.", ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: string, title: string) => {
    Alert.alert("Supprimer le produit", `Supprimer "${title}" ?`, [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer", style: "destructive",
        onPress: async () => {
          if (id.startsWith("demo-")) {
            setProducts((p) => p.filter((x) => x.id !== id));
            return;
          }
          try {
            const api = getApi();
            await api.delete(`/products/${id}`);
            setProducts((p) => p.filter((x) => x.id !== id));
          } catch {
            Alert.alert("Erreur", "Impossible de supprimer le produit");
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
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Retour</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Boutique</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openAddModal} activeOpacity={0.85}>
          <Text style={styles.addBtnText}>+ Ajouter</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statPill}>
            <Text style={styles.statNum}>{products.length}</Text>
            <Text style={styles.statLbl}>Produits</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statNum}>{products.filter((p) => p.type === "digital").length}</Text>
            <Text style={styles.statLbl}>Numériques</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statNum}>{products.filter((p) => p.available).length}</Text>
            <Text style={styles.statLbl}>Disponibles</Text>
          </View>
        </View>

        {products.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🛍️</Text>
            <Text style={styles.emptyTitle}>Aucun produit</Text>
            <Text style={styles.emptySub}>Ajoutez votre premier produit pour commencer à vendre</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={openAddModal} activeOpacity={0.85}>
              <Text style={styles.emptyBtnText}>Ajouter un produit</Text>
            </TouchableOpacity>
          </View>
        ) : (
          products.map((product) => {
            const typeStyle = TYPE_COLORS[product.type] ?? { bg: "#f3f4f6", text: "#374151" };
            return (
              <View key={product.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{product.title}</Text>
                  <View style={[styles.typeBadge, { backgroundColor: typeStyle.bg }]}>
                    <Text style={[styles.typeBadgeText, { color: typeStyle.text }]}>
                      {product.type === "digital" ? "📥 Numérique" : "📦 Physique"}
                    </Text>
                  </View>
                </View>
                {product.description ? (
                  <Text style={styles.cardDesc} numberOfLines={2}>{product.description}</Text>
                ) : null}
                <View style={styles.cardMeta}>
                  <Text style={styles.price}>{product.price.toFixed(2)} €</Text>
                  {product.type === "physical" && (
                    <Text style={styles.stock}>Stock: {product.stock}</Text>
                  )}
                  <View style={[styles.availBadge, { backgroundColor: product.available ? "#f0fdf4" : "#fef2f2" }]}>
                    <Text style={[styles.availText, { color: product.available ? "#166534" : "#dc2626" }]}>
                      {product.available ? "✓ Disponible" : "Épuisé"}
                    </Text>
                  </View>
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => openEditModal(product)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.editBtnText}>✏️ Modifier</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDelete(product.id, product.title)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.deleteBtnText}>🗑 Supprimer</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {formMode === "add" ? "Nouveau produit" : "Modifier le produit"}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {msg && (
              <View style={[styles.msgBox, { backgroundColor: msg.ok ? "#F0FDF4" : "#FEF2F2" }]}>
                <Text style={[styles.msgText, { color: msg.ok ? "#166534" : "#DC2626" }]}>{msg.text}</Text>
              </View>
            )}

            <Text style={styles.fieldLabel}>Titre *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Pack de brushes Procreate"
              placeholderTextColor="#9ca3af"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="Décrivez votre produit..."
              placeholderTextColor="#9ca3af"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />

            <Text style={styles.fieldLabel}>Prix (€) *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 9.99"
              placeholderTextColor="#9ca3af"
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
            />

            <Text style={styles.fieldLabel}>Type</Text>
            <View style={styles.typeRow}>
              {(["digital", "physical"] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.typeBtn, type === t && styles.typeBtnActive]}
                  onPress={() => setType(t)}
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
                <Text style={styles.fieldLabel}>Stock</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: 10"
                  placeholderTextColor="#9ca3af"
                  value={stock}
                  onChangeText={setStock}
                  keyboardType="number-pad"
                />
              </>
            )}

            <TouchableOpacity
              style={[styles.confirmBtn, submitting && styles.confirmBtnDisabled]}
              onPress={handleSubmit}
              disabled={submitting}
              activeOpacity={0.85}
            >
              {submitting
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={styles.confirmBtnText}>
                    {formMode === "add" ? "Ajouter le produit" : "Enregistrer"}
                  </Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9F9F9" },
  scroll: { flex: 1 },
  content: { paddingBottom: 48 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },

  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: "#fff", paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  headerLeft: { flex: 1 },
  backBtn: { marginBottom: 4 },
  backBtnText: { fontSize: 13, color: "#888" },
  title: { fontSize: 22, fontWeight: "800", color: "#111" },
  addBtn: {
    backgroundColor: KOFI_RED, borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  addBtnText: { color: "#fff", fontSize: 13, fontWeight: "700" },

  statsRow: {
    flexDirection: "row", gap: 10,
    paddingHorizontal: 16, paddingVertical: 14,
    backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  statPill: {
    flex: 1, backgroundColor: "#F9F9F9", borderRadius: 12,
    paddingVertical: 10, alignItems: "center",
  },
  statNum: { fontSize: 20, fontWeight: "800", color: "#111" },
  statLbl: { fontSize: 11, color: "#888", marginTop: 2 },

  emptyCard: {
    margin: 16, backgroundColor: "#fff", borderRadius: 16,
    padding: 40, alignItems: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#111", marginBottom: 8 },
  emptySub: { fontSize: 14, color: "#888", textAlign: "center", lineHeight: 20, marginBottom: 20 },
  emptyBtn: {
    backgroundColor: KOFI_RED, borderRadius: 25,
    paddingVertical: 12, paddingHorizontal: 24,
  },
  emptyBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },

  card: {
    backgroundColor: "#fff", marginHorizontal: 16, marginTop: 12,
    borderRadius: 14, padding: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 3, elevation: 1,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  cardTitle: { fontSize: 16, fontWeight: "600", color: "#111827", flex: 1, marginRight: 8 },
  typeBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  typeBadgeText: { fontSize: 11, fontWeight: "600" },
  cardDesc: { fontSize: 13, color: "#666", lineHeight: 18, marginBottom: 8 },
  cardMeta: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  price: { fontSize: 18, fontWeight: "700", color: "#111827" },
  stock: { fontSize: 13, color: "#6b7280" },
  availBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  availText: { fontSize: 11, fontWeight: "600" },
  cardActions: { flexDirection: "row", gap: 10 },
  editBtn: {
    flex: 1, borderWidth: 1, borderColor: "#d1d5db",
    borderRadius: 8, paddingVertical: 8, alignItems: "center",
  },
  editBtnText: { fontSize: 13, fontWeight: "600", color: "#374151" },
  deleteBtn: {
    flex: 1, backgroundColor: "#fef2f2", borderRadius: 8,
    paddingVertical: 8, alignItems: "center",
  },
  deleteBtnText: { fontSize: 13, fontWeight: "600", color: "#dc2626" },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 40, maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#111" },
  modalClose: { fontSize: 18, color: "#aaa", padding: 4 },
  msgBox: { borderRadius: 8, padding: 10, marginBottom: 12 },
  msgText: { fontSize: 13, fontWeight: "500" },
  fieldLabel: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 14, color: "#111", backgroundColor: "#f9fafb",
  },
  inputMultiline: { height: 80, textAlignVertical: "top" },
  typeRow: { flexDirection: "row", gap: 10 },
  typeBtn: {
    flex: 1, borderWidth: 1, borderColor: "#d1d5db",
    borderRadius: 10, paddingVertical: 10, alignItems: "center",
    backgroundColor: "#f9fafb",
  },
  typeBtnActive: { borderColor: KOFI_RED, backgroundColor: "#FFF0EF" },
  typeBtnText: { fontSize: 13, fontWeight: "600", color: "#374151" },
  typeBtnTextActive: { color: KOFI_RED },
  confirmBtn: {
    backgroundColor: KOFI_RED, borderRadius: 25,
    paddingVertical: 14, alignItems: "center", marginTop: 20,
  },
  confirmBtnDisabled: { backgroundColor: "#ccc" },
  confirmBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
