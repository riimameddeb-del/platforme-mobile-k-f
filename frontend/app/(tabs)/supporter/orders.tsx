import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Image,
} from "react-native";
import { getApi } from "../../../lib/api";

const KOFI_RED = "#FF5E5B";

const ARTWORK_IMAGES = [
  "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=400&q=80",
  "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=400&q=80",
  "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&q=80",
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80",
  "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&q=80",
  "https://images.unsplash.com/photo-1501084817091-a4f3d1d19e07?w=400&q=80",
  "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=400&q=80",
  "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=400&q=80",
];

// Simple hash to get a consistent image index from a product id string
function hashIndex(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) & 0xffffffff;
  }
  return Math.abs(hash) % ARTWORK_IMAGES.length;
}

interface Product {
  id: string;
  title: string;
  type: string;
}

interface Order {
  id: string;
  productTitle?: string;
  amount: number;
  createdAt: string;
  product?: Product;
}

const DEMO_ORDERS: Order[] = [
  {
    id: "order-demo-1",
    amount: 12.99,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    product: { id: "prod-demo-1", title: "Pack de brushes Procreate", type: "digital" },
  },
  {
    id: "order-demo-2",
    amount: 35.00,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    product: { id: "prod-demo-2", title: "Print A3 signé", type: "physical" },
  },
  {
    id: "order-demo-3",
    amount: 24.99,
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    product: { id: "prod-demo-3", title: "Tutoriel vidéo — Aquarelle", type: "digital" },
  },
];

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>(DEMO_ORDERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadMsg, setDownloadMsg] = useState<{ orderId: string; msg: string; ok: boolean } | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const api = getApi();
        const response = await api.get("/orders/me");
        const data = response.data;
        const fetched = Array.isArray(data) ? data : data.orders || [];
        if (fetched.length > 0) setOrders(fetched);
      } catch {
        // Keep demo data silently
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleDownload = async (order: Order) => {
    const productId = order.product?.id;
    if (!productId) return;
    setDownloadingId(order.id);
    setDownloadMsg(null);
    try {
      const api = getApi();
      await api.get(`/products/${productId}/download`);
      setDownloadMsg({ orderId: order.id, msg: "✓ Téléchargement démarré", ok: true });
    } catch (e: any) {
      setDownloadMsg({ orderId: order.id, msg: e.response?.data?.error?.message || "Erreur lors du téléchargement.", ok: false });
    } finally {
      setDownloadingId(null);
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
      <Text style={styles.title}>Mes commandes</Text>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>⚠ {error}</Text>
        </View>
      )}

      {orders.length === 0 && !error ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🛍️</Text>
          <Text style={styles.emptyTitle}>Aucune commande</Text>
          <Text style={styles.emptySubtitle}>Vos achats apparaîtront ici une fois que vous aurez passé une commande.</Text>
        </View>
      ) : (
        orders.map((order, index) => {
          const productType = order.product?.type;
          const productTitle = order.product?.title || order.productTitle || "Produit";
          const imageIndex = order.product?.id ? hashIndex(order.product.id) : index % ARTWORK_IMAGES.length;
          const imageUri = ARTWORK_IMAGES[imageIndex];
          const isDownloading = downloadingId === order.id;
          const msg = downloadMsg?.orderId === order.id ? downloadMsg : null;

          return (
            <View key={order.id} style={styles.orderCard}>
              <Image
                source={{ uri: imageUri }}
                style={styles.orderImage}
                resizeMode="cover"
              />
              <View style={styles.orderBody}>
                <View style={styles.orderTopRow}>
                  <Text style={styles.orderTitle} numberOfLines={2}>{productTitle}</Text>
                  {productType && (
                    <View style={[
                      styles.typeBadge,
                      { backgroundColor: productType === "digital" ? "#EFF8FF" : "#F0FDF4" },
                    ]}>
                      <Text style={[
                        styles.typeBadgeText,
                        { color: productType === "digital" ? "#1D4ED8" : "#166534" },
                      ]}>
                        {productType === "digital" ? "📥 Numérique" : "📦 Physique"}
                      </Text>
                    </View>
                  )}
                </View>

                <Text style={styles.orderAmount}>{Number(order.amount).toFixed(2)} €</Text>
                <Text style={styles.orderDate}>
                  {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                    day: "numeric", month: "long", year: "numeric",
                  })}
                </Text>

                {msg && (
                  <View style={[styles.msgBox, { backgroundColor: msg.ok ? "#F0FDF4" : "#FEF2F2" }]}>
                    <Text style={[styles.msgText, { color: msg.ok ? "#166534" : "#DC2626" }]}>{msg.msg}</Text>
                  </View>
                )}

                {productType === "digital" && (
                  <TouchableOpacity
                    style={[styles.downloadBtn, isDownloading && styles.downloadBtnDisabled]}
                    onPress={() => handleDownload(order)}
                    disabled={isDownloading}
                    activeOpacity={0.85}
                  >
                    {isDownloading
                      ? <ActivityIndicator color="#fff" size="small" />
                      : <Text style={styles.downloadBtnText}>⬇ Télécharger</Text>}
                  </TouchableOpacity>
                )}

                {productType === "physical" && (
                  <View style={styles.shippingBadge}>
                    <Text style={styles.shippingBadgeText}>🚚 Livraison en cours</Text>
                  </View>
                )}
              </View>
            </View>
          );
        })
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

  emptyCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 40,
    alignItems: "center", marginTop: 8,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#111", marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: "#888", textAlign: "center", lineHeight: 20 },

  orderCard: {
    backgroundColor: "#fff", borderRadius: 16, overflow: "hidden",
    marginBottom: 16, shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 6, elevation: 2,
  },
  orderImage: { width: "100%", height: 160, backgroundColor: "#f3f4f6" },
  orderBody: { padding: 14 },
  orderTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 },
  orderTitle: { fontSize: 16, fontWeight: "700", color: "#111", flex: 1, marginRight: 8 },
  typeBadge: {
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3,
    alignSelf: "flex-start",
  },
  typeBadgeText: { fontSize: 11, fontWeight: "600" },
  orderAmount: { fontSize: 18, fontWeight: "800", color: KOFI_RED, marginBottom: 4 },
  orderDate: { fontSize: 12, color: "#aaa", marginBottom: 10 },
  msgBox: { borderRadius: 8, padding: 8, marginBottom: 10 },
  msgText: { fontSize: 13, fontWeight: "500" },
  downloadBtn: {
    backgroundColor: KOFI_RED, borderRadius: 20,
    paddingVertical: 10, alignItems: "center",
  },
  downloadBtnDisabled: { backgroundColor: "#ccc" },
  downloadBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  shippingBadge: {
    backgroundColor: "#FFF7ED", borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 8, alignSelf: "flex-start",
  },
  shippingBadgeText: { fontSize: 13, fontWeight: "600", color: "#C2410C" },
});
