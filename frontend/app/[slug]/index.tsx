import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
  Image,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getApi } from "../../lib/api";
import { useAuth } from "../../hooks/useAuth";
import PaymentModal from "../../components/PaymentModal";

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

const DEMO_PRODUCTS: Product[] = [
  {
    id: "demo-p1",
    title: "Pack de brushes Procreate",
    description: "50 brushes professionnels pour Procreate, idéaux pour l'illustration et le concept art.",
    price: 12.99,
    type: "digital",
    available: true,
  },
  {
    id: "demo-p2",
    title: "Print A3 signé",
    description: "Impression haute qualité sur papier mat 300g, signée à la main.",
    price: 35.00,
    type: "physical",
    available: true,
  },
  {
    id: "demo-p3",
    title: "Tutoriel vidéo — Aquarelle",
    description: "2h de formation complète sur la technique aquarelle numérique.",
    price: 24.99,
    type: "digital",
    available: true,
  },
];

const DEMO_TIERS: SubscriptionTier[] = [
  {
    id: "demo-t1",
    name: "Supporter ☕",
    description: "Soutenez mon travail et accédez aux coulisses de ma création.",
    monthlyPrice: 3.99,
    benefits: [
      "Accès aux coulisses exclusives",
      "Mention dans les crédits",
      "Newsletter mensuelle",
    ],
  },
  {
    id: "demo-t2",
    name: "Fan ⭐",
    description: "Accédez à tout le contenu exclusif et participez aux votes.",
    monthlyPrice: 9.99,
    benefits: [
      "Tout du palier Supporter",
      "Contenu exclusif en avant-première",
      "Vote sur les prochains projets",
      "Accès aux tutoriels premium",
    ],
  },
  {
    id: "demo-t3",
    name: "Mécène 👑",
    description: "Le soutien ultime — accès VIP et commission mensuelle offerte.",
    monthlyPrice: 24.99,
    benefits: [
      "Tout du palier Fan",
      "1 commission personnalisée/mois",
      "Appel mensuel en direct",
      "Votre nom dans les œuvres",
    ],
  },
];

interface CreatorProfile {
  id: string;
  displayName: string;
  bio: string;
  avatarUrl?: string;
  bannerUrl?: string;
  currency: string;
  thankYouMessage?: string;
  commissionsEnabled?: boolean;
}

interface Post {
  id: string;
  title: string;
  body: string;
  visibility: string;
  publishedAt: string;
  locked?: boolean;
}

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  type: string;
  available: boolean;
}

interface SubscriptionTier {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  benefits: string[];
}

interface FinancingGoal {
  id: string;
  title: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

type ShopFilter = "all" | "digital" | "physical";
type ActiveTab = "posts" | "shop" | "membership";

export default function CreatorProfileScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [creator, setCreator] = useState<CreatorProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tiers, setTiers] = useState<SubscriptionTier[]>([]);
  const [goals, setGoals] = useState<FinancingGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("posts");
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [shopFilter, setShopFilter] = useState<ShopFilter>("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderMsg, setOrderMsg] = useState<{ msg: string; ok: boolean } | null>(null);
  const [subscribingId, setSubscribingId] = useState<string | null>(null);
  const [subscribedTierIds, setSubscribedTierIds] = useState<string[]>([]);
  const [tierMsg, setTierMsg] = useState<{ tierId: string; msg: string; ok: boolean } | null>(null);
  const { user } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();

  const isWide = width >= 600;

  useEffect(() => {
    if (!slug) return;
    const load = async () => {
      try {
        const api = getApi();
        const [profileRes, postsRes, productsRes, tiersRes, goalsRes] = await Promise.allSettled([
          api.get(`/creators/${slug}`),
          api.get(`/posts?creatorId=${slug}`),
          api.get(`/products?creatorSlug=${slug}`),
          api.get(`/tiers?creatorSlug=${slug}`),
          api.get(`/creators/${slug}/goals`),
        ]);

        if (profileRes.status === "fulfilled") {
          setCreator(profileRes.value.data.creator || profileRes.value.data);
        } else {
          setError("Créateur introuvable");
        }
        if (postsRes.status === "fulfilled") setPosts(postsRes.value.data || []);
        if (productsRes.status === "fulfilled") {
          const fetched = productsRes.value.data || [];
          setProducts(fetched.length > 0 ? fetched : DEMO_PRODUCTS);
        } else {
          setProducts(DEMO_PRODUCTS);
        }
        if (tiersRes.status === "fulfilled") {
          const fetched = tiersRes.value.data?.tiers || tiersRes.value.data || [];
          setTiers(fetched.length > 0 ? fetched : DEMO_TIERS);
        } else {
          setTiers(DEMO_TIERS);
        }
        if (goalsRes.status === "fulfilled") setGoals(goalsRes.value.data || []);
      } catch {
        setError("Créateur introuvable");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  // Load existing subscriptions to know which tiers are already subscribed
  useEffect(() => {
    if (!user) return;
    const loadSubs = async () => {
      try {
        const api = getApi();
        const res = await api.get("/subscriptions/me");
        const subs = res.data || [];
        setSubscribedTierIds(subs.map((s: any) => s.tierId || s.tier?.id).filter(Boolean));
      } catch {
        // ignore
      }
    };
    loadSubs();
  }, [user]);

  const addToCart = (product: Product) => {
    if (!user) { router.push("/(auth)/login"); return; }
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) return prev.map((i) => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product, quantity: 1 }];
    });
    setOrderMsg(null);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const cartTotal = cart.reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const handleCheckout = async () => {
    if (!user) { router.push("/(auth)/login"); return; }
    if (cart.length === 0) return;
    setOrderLoading(true);
    setOrderMsg(null);
    try {
      const api = getApi();
      for (const item of cart) {
        await api.post("/orders", { productId: item.product.id });
      }
      setCart([]);
      setOrderMsg({ msg: "✓ Commande passée avec succès !", ok: true });
    } catch (e: any) {
      setOrderMsg({ msg: e.response?.data?.error?.message || "Erreur lors de la commande", ok: false });
    } finally {
      setOrderLoading(false);
    }
  };

  const handleSubscribe = async (tier: SubscriptionTier) => {
    if (!user) { router.push("/(auth)/login"); return; }
    setSubscribingId(tier.id);
    setTierMsg(null);
    try {
      const api = getApi();
      await api.post("/subscriptions", { tierId: tier.id });
      setSubscribedTierIds((prev) => [...prev, tier.id]);
      setTierMsg({ tierId: tier.id, msg: `✓ Abonnement "${tier.name}" activé !`, ok: true });
    } catch (e: any) {
      setTierMsg({ tierId: tier.id, msg: e.response?.data?.error?.message || "Erreur lors de l'abonnement.", ok: false });
    } finally {
      setSubscribingId(null);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (shopFilter === "all") return true;
    if (shopFilter === "digital") return p.type === "digital";
    if (shopFilter === "physical") return p.type === "physical";
    return true;
  });

  const getInitials = (name: string) =>
    name ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : "?";

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={KOFI_RED} />
      </View>
    );
  }

  if (error || !creator) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorIcon}>☕</Text>
        <Text style={styles.errorTitle}>{error || "Créateur introuvable"}</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>← Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll}>
      {/* Banner */}
      <View style={styles.banner} />

      {/* Profile header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarWrapper}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(creator.displayName)}</Text>
          </View>
        </View>
        <Text style={styles.displayName}>{creator.displayName}</Text>
        <Text style={styles.profileSlug}>ko-fi.com/{slug}</Text>
        {creator.bio ? <Text style={styles.bio}>{creator.bio}</Text> : null}

        <TouchableOpacity
          style={styles.donateBtn}
          onPress={() => { if (!user) { router.push("/(auth)/login"); return; } setPaymentModalOpen(true); }}
          activeOpacity={0.85}
        >
          <Text style={styles.donateBtnText}>☕ Offrir un café</Text>
        </TouchableOpacity>

        <PaymentModal
          visible={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          creatorSlug={slug as string}
          creatorName={creator.displayName}
          thankYouMessage={creator.thankYouMessage}
        />
      </View>

      {/* Financing Goals */}
      {goals.length > 0 && (
        <View style={styles.goalsSection}>
          <Text style={styles.goalsSectionTitle}>🎯 Objectifs de financement</Text>
          {goals.map((goal) => {
            const pct = Math.min(100, Math.round((Number(goal.currentAmount) / Number(goal.targetAmount)) * 100));
            const completed = pct >= 100;
            return (
              <View key={goal.id} style={styles.goalCard}>
                <View style={styles.goalHeader}>
                  <Text style={styles.goalTitle}>{goal.title}</Text>
                  {completed && <Text style={styles.goalCompletedBadge}>✓ Atteint</Text>}
                </View>
                {goal.description ? <Text style={styles.goalDesc}>{goal.description}</Text> : null}
                <View style={styles.goalProgressBg}>
                  <View style={[styles.goalProgressFill, { width: `${pct}%` as any, backgroundColor: completed ? "#22C55E" : KOFI_RED }]} />
                </View>
                <View style={styles.goalAmounts}>
                  <Text style={styles.goalCurrent}>{Number(goal.currentAmount).toFixed(0)} {goal.currency}</Text>
                  <Text style={styles.goalPct}>{pct}%</Text>
                  <Text style={styles.goalTarget}>{Number(goal.targetAmount).toFixed(0)} {goal.currency}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Tabs */}
      <View style={styles.tabs}>
        {(["posts", "shop", "membership"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === "posts" ? "Publications" : tab === "shop" ? "Boutique" : "Membership"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab content */}
      <View style={styles.tabContent}>

        {/* ── PUBLICATIONS TAB ── */}
        {activeTab === "posts" && (
          <>
            {posts.length === 0 ? (
              <View style={styles.emptyTab}>
                <Text style={styles.emptyTabIcon}>✍️</Text>
                <Text style={styles.emptyTabText}>Aucune publication pour l'instant</Text>
              </View>
            ) : (
              posts.map((post) => (
                <View key={post.id} style={styles.postCard}>
                  {post.locked ? (
                    <View style={styles.lockedBadge}>
                      <Text style={styles.lockedBadgeText}>🔒 Membres uniquement</Text>
                    </View>
                  ) : null}
                  <Text style={styles.postTitle}>{post.title}</Text>
                  {!post.locked && <Text style={styles.postBody} numberOfLines={3}>{post.body}</Text>}
                  {post.locked && <Text style={styles.postLockedMsg}>Abonnez-vous pour lire ce contenu exclusif</Text>}
                  <Text style={styles.postDate}>
                    {new Date(post.publishedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                  </Text>
                </View>
              ))
            )}
          </>
        )}

        {/* ── SHOP TAB ── */}
        {activeTab === "shop" && (
          <>
            {/* Filter row with cart badge */}
            <View style={styles.filterRow}>
              {(["all", "digital", "physical"] as ShopFilter[]).map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterChip, shopFilter === f && styles.filterChipActive]}
                  onPress={() => setShopFilter(f)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.filterChipText, shopFilter === f && styles.filterChipTextActive]}>
                    {f === "all" ? "Tous" : f === "digital" ? "📥 Numérique" : "📦 Physique"}
                  </Text>
                </TouchableOpacity>
              ))}
              <View style={styles.cartBadgeContainer}>
                <Text style={styles.cartBadgeIcon}>🛒</Text>
                {cartCount > 0 && (
                  <View style={styles.cartBadge}>
                    <Text style={styles.cartBadgeText}>{cartCount}</Text>
                  </View>
                )}
              </View>
            </View>

            {filteredProducts.length === 0 ? (
              <View style={styles.emptyTab}>
                <Text style={styles.emptyTabIcon}>🛍️</Text>
                <Text style={styles.emptyTabText}>Aucun produit disponible</Text>
              </View>
            ) : (
              <View style={[styles.productGrid, isWide && styles.productGridWide]}>
                {filteredProducts.map((product, index) => {
                  const inCart = cart.find((i) => i.product.id === product.id);
                  const imageUri = ARTWORK_IMAGES[index % ARTWORK_IMAGES.length];
                  return (
                    <View key={product.id} style={[styles.productCard, isWide && styles.productCardWide]}>
                      <Image
                        source={{ uri: imageUri }}
                        style={styles.productImage}
                        resizeMode="cover"
                      />
                      <View style={styles.productCardBody}>
                        <View style={[styles.productTypeBadge, { backgroundColor: product.type === "digital" ? "#EFF8FF" : "#F0FDF4" }]}>
                          <Text style={[styles.productTypeText, { color: product.type === "digital" ? "#1D4ED8" : "#166534" }]}>
                            {product.type === "digital" ? "📥 Numérique" : "📦 Physique"}
                          </Text>
                        </View>
                        <Text style={styles.productTitle} numberOfLines={2}>{product.title}</Text>
                        <Text style={styles.productPrice}>{Number(product.price).toFixed(2)} {creator.currency || "€"}</Text>
                        {inCart && (
                          <View style={styles.inCartBadge}>
                            <Text style={styles.inCartText}>✓ Dans le panier ({inCart.quantity})</Text>
                          </View>
                        )}
                        <TouchableOpacity
                          style={[styles.addToCartBtn, !product.available && styles.addToCartBtnDisabled]}
                          disabled={!product.available}
                          onPress={() => addToCart(product)}
                          activeOpacity={0.85}
                        >
                          <Text style={styles.addToCartBtnText}>
                            {product.available ? "Ajouter au panier" : "Épuisé"}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {/* Cart summary */}
            {cart.length > 0 && (
              <View style={styles.cartSummary}>
                <Text style={styles.cartSummaryTitle}>🛒 Panier</Text>
                {cart.map((item) => (
                  <View key={item.product.id} style={styles.cartRow}>
                    <Text style={styles.cartItemName} numberOfLines={1}>{item.product.title}</Text>
                    <Text style={styles.cartItemQty}>x{item.quantity}</Text>
                    <Text style={styles.cartItemPrice}>{(Number(item.product.price) * item.quantity).toFixed(2)} €</Text>
                    <TouchableOpacity onPress={() => removeFromCart(item.product.id)} style={styles.cartRemoveBtn}>
                      <Text style={styles.cartRemoveText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <View style={styles.cartTotalRow}>
                  <Text style={styles.cartTotalLabel}>Total</Text>
                  <Text style={styles.cartTotalValue}>{cartTotal.toFixed(2)} €</Text>
                </View>
                {orderMsg && (
                  <View style={[styles.orderMsgBox, { backgroundColor: orderMsg.ok ? "#F0FDF4" : "#FEF2F2" }]}>
                    <Text style={[styles.orderMsgText, { color: orderMsg.ok ? "#166534" : "#DC2626" }]}>{orderMsg.msg}</Text>
                  </View>
                )}
                <TouchableOpacity
                  style={[styles.checkoutBtn, orderLoading && styles.checkoutBtnDisabled]}
                  onPress={handleCheckout}
                  disabled={orderLoading}
                  activeOpacity={0.85}
                >
                  {orderLoading
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={styles.checkoutBtnText}>Passer commande</Text>}
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {/* ── MEMBERSHIP TAB ── */}
        {activeTab === "membership" && (
          <>
            {tiers.length === 0 ? (
              <View style={styles.emptyTab}>
                <Text style={styles.emptyTabIcon}>⭐</Text>
                <Text style={styles.emptyTabText}>Aucun abonnement disponible</Text>
              </View>
            ) : (
              tiers.map((tier) => {
                const isSubscribed = subscribedTierIds.includes(tier.id);
                const isLoading = subscribingId === tier.id;
                const msg = tierMsg?.tierId === tier.id ? tierMsg : null;
                return (
                  <View key={tier.id} style={styles.tierCard}>
                    <View style={styles.tierCardHeader}>
                      <Text style={styles.tierName}>{tier.name}</Text>
                      {isSubscribed && (
                        <View style={styles.subscribedBadge}>
                          <Text style={styles.subscribedBadgeText}>✓ Abonné</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.tierPrice}>{Number(tier.monthlyPrice).toFixed(2)} €/mois</Text>
                    {tier.description ? <Text style={styles.tierDesc}>{tier.description}</Text> : null}
                    {tier.benefits && tier.benefits.length > 0 && (
                      <View style={styles.benefitsList}>
                        {tier.benefits.map((benefit, i) => (
                          <View key={i} style={styles.benefitRow}>
                            <Text style={styles.benefitCheck}>✓</Text>
                            <Text style={styles.benefitText}>{benefit}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                    {msg && (
                      <View style={[styles.tierMsgBox, { backgroundColor: msg.ok ? "#F0FDF4" : "#FEF2F2" }]}>
                        <Text style={[styles.tierMsgText, { color: msg.ok ? "#166534" : "#DC2626" }]}>{msg.msg}</Text>
                      </View>
                    )}
                    {!isSubscribed && (
                      <TouchableOpacity
                        style={[styles.subscribeBtn, isLoading && styles.subscribeBtnDisabled]}
                        onPress={() => handleSubscribe(tier)}
                        disabled={isLoading}
                        activeOpacity={0.85}
                      >
                        {isLoading
                          ? <ActivityIndicator color="#fff" size="small" />
                          : <Text style={styles.subscribeBtnText}>S'abonner</Text>}
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#F9F9F9" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff", padding: 24 },
  errorIcon: { fontSize: 48, marginBottom: 12 },
  errorTitle: { fontSize: 18, fontWeight: "600", color: "#333", marginBottom: 20 },
  backBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: "#ddd" },
  backBtnText: { fontSize: 14, color: "#555" },

  // Banner & profile
  banner: { height: 140, backgroundColor: KOFI_RED },
  profileHeader: {
    backgroundColor: "#fff", paddingHorizontal: 24,
    paddingBottom: 24, alignItems: "center",
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  avatarWrapper: { marginTop: -40, marginBottom: 12 },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: KOFI_RED, justifyContent: "center",
    alignItems: "center", borderWidth: 4, borderColor: "#fff",
  },
  avatarText: { color: "#fff", fontSize: 28, fontWeight: "700" },
  displayName: { fontSize: 22, fontWeight: "800", color: "#111", marginBottom: 4 },
  profileSlug: { fontSize: 13, color: "#aaa", marginBottom: 10 },
  bio: { fontSize: 14, color: "#555", textAlign: "center", lineHeight: 20, marginBottom: 16 },
  donateBtn: {
    backgroundColor: KOFI_RED, borderRadius: 25,
    paddingVertical: 14, paddingHorizontal: 32, alignItems: "center",
    marginTop: 8, marginBottom: 8,
  },
  donateBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  // Financing Goals
  goalsSection: {
    backgroundColor: "#fff", marginTop: 8,
    paddingHorizontal: 16, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  goalsSectionTitle: { fontSize: 16, fontWeight: "700", color: "#111", marginBottom: 12 },
  goalCard: {
    backgroundColor: "#FFF9F9", borderRadius: 12, padding: 14,
    marginBottom: 10, borderWidth: 1, borderColor: "#FFE4E4",
  },
  goalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  goalTitle: { fontSize: 14, fontWeight: "700", color: "#111", flex: 1 },
  goalCompletedBadge: {
    fontSize: 11, fontWeight: "700", color: "#166534",
    backgroundColor: "#F0FDF4", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  goalDesc: { fontSize: 12, color: "#888", marginBottom: 8 },
  goalProgressBg: { height: 8, backgroundColor: "#F3F4F6", borderRadius: 4, overflow: "hidden", marginBottom: 6 },
  goalProgressFill: { height: 8, borderRadius: 4 },
  goalAmounts: { flexDirection: "row", justifyContent: "space-between" },
  goalCurrent: { fontSize: 12, fontWeight: "700", color: KOFI_RED },
  goalPct: { fontSize: 12, fontWeight: "600", color: "#888" },
  goalTarget: { fontSize: 12, color: "#888" },

  // Tabs
  tabs: {
    flexDirection: "row", backgroundColor: "#fff",
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  tab: {
    flex: 1, paddingVertical: 14, alignItems: "center",
    borderBottomWidth: 2, borderBottomColor: "transparent",
  },
  tabActive: { borderBottomColor: KOFI_RED },
  tabText: { fontSize: 14, fontWeight: "500", color: "#888" },
  tabTextActive: { color: KOFI_RED, fontWeight: "700" },
  tabContent: { padding: 16 },

  // Empty states
  emptyTab: { alignItems: "center", paddingVertical: 40 },
  emptyTabIcon: { fontSize: 40, marginBottom: 12 },
  emptyTabText: { fontSize: 15, color: "#888" },

  // Posts
  postCard: {
    backgroundColor: "#fff", borderRadius: 14, padding: 16,
    marginBottom: 12, shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  lockedBadge: {
    alignSelf: "flex-start", backgroundColor: "#F3F4F6",
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 8,
  },
  lockedBadgeText: { fontSize: 12, color: "#555", fontWeight: "500" },
  postTitle: { fontSize: 16, fontWeight: "700", color: "#111", marginBottom: 6 },
  postBody: { fontSize: 14, color: "#555", lineHeight: 20, marginBottom: 8 },
  postLockedMsg: { fontSize: 13, color: "#888", fontStyle: "italic", marginBottom: 8 },
  postDate: { fontSize: 12, color: "#aaa" },

  // Shop filters
  filterRow: {
    flexDirection: "row", flexWrap: "wrap", gap: 8,
    marginBottom: 16, alignItems: "center",
  },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1, borderColor: "#e5e7eb", backgroundColor: "#f9fafb",
  },
  filterChipActive: { backgroundColor: KOFI_RED, borderColor: KOFI_RED },
  filterChipText: { fontSize: 13, fontWeight: "500", color: "#374151" },
  filterChipTextActive: { color: "#fff" },
  cartBadgeContainer: { marginLeft: "auto", position: "relative", padding: 4 },
  cartBadgeIcon: { fontSize: 24 },
  cartBadge: {
    position: "absolute", top: 0, right: 0,
    backgroundColor: KOFI_RED, borderRadius: 10,
    minWidth: 18, height: 18, justifyContent: "center", alignItems: "center",
  },
  cartBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },

  // Product grid
  productGrid: { flexDirection: "column" },
  productGridWide: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  productCard: {
    backgroundColor: "#fff", borderRadius: 14, overflow: "hidden",
    marginBottom: 12, shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  productCardWide: { width: "48%" },
  productImage: { width: "100%", height: 160, backgroundColor: "#f3f4f6" },
  productCardBody: { padding: 12 },
  productTypeBadge: {
    alignSelf: "flex-start", borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3, marginBottom: 6,
  },
  productTypeText: { fontSize: 11, fontWeight: "600" },
  productTitle: { fontSize: 15, fontWeight: "700", color: "#111", marginBottom: 4 },
  productPrice: { fontSize: 16, fontWeight: "700", color: KOFI_RED, marginBottom: 8 },
  inCartBadge: {
    marginBottom: 8, backgroundColor: "#F0FDF4", borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3, alignSelf: "flex-start",
  },
  inCartText: { fontSize: 11, color: "#166534", fontWeight: "600" },
  addToCartBtn: {
    backgroundColor: KOFI_RED, borderRadius: 20,
    paddingVertical: 10, alignItems: "center",
  },
  addToCartBtnDisabled: { backgroundColor: "#ccc" },
  addToCartBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" },

  // Cart summary
  cartSummary: {
    backgroundColor: "#fff", borderRadius: 16, padding: 16,
    marginTop: 8, borderWidth: 1.5, borderColor: KOFI_RED,
  },
  cartSummaryTitle: { fontSize: 16, fontWeight: "700", color: "#111", marginBottom: 12 },
  cartRow: { flexDirection: "row", alignItems: "center", marginBottom: 8, gap: 8 },
  cartItemName: { flex: 1, fontSize: 13, color: "#333" },
  cartItemQty: { fontSize: 13, color: "#888", width: 24, textAlign: "center" },
  cartItemPrice: { fontSize: 13, fontWeight: "600", color: "#111", width: 60, textAlign: "right" },
  cartRemoveBtn: { padding: 4 },
  cartRemoveText: { fontSize: 12, color: "#aaa" },
  cartTotalRow: {
    flexDirection: "row", justifyContent: "space-between",
    borderTopWidth: 1, borderTopColor: "#f0f0f0",
    paddingTop: 10, marginTop: 4, marginBottom: 12,
  },
  cartTotalLabel: { fontSize: 15, fontWeight: "700", color: "#111" },
  cartTotalValue: { fontSize: 15, fontWeight: "800", color: KOFI_RED },
  orderMsgBox: { borderRadius: 8, padding: 10, marginBottom: 10 },
  orderMsgText: { fontSize: 13, fontWeight: "500", textAlign: "center" },
  checkoutBtn: {
    backgroundColor: KOFI_RED, borderRadius: 25,
    paddingVertical: 13, alignItems: "center",
  },
  checkoutBtnDisabled: { backgroundColor: "#ccc" },
  checkoutBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },

  // Tiers / Membership
  tierCard: {
    backgroundColor: "#fff", borderRadius: 14, padding: 20,
    marginBottom: 12, borderWidth: 2, borderColor: "#FFE4E4",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  tierCardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  tierName: { fontSize: 18, fontWeight: "700", color: "#111", flex: 1 },
  subscribedBadge: {
    backgroundColor: "#F0FDF4", borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  subscribedBadgeText: { fontSize: 12, fontWeight: "700", color: "#166534" },
  tierPrice: { fontSize: 22, fontWeight: "800", color: KOFI_RED, marginBottom: 8 },
  tierDesc: { fontSize: 14, color: "#555", lineHeight: 20, marginBottom: 12 },
  benefitsList: { marginBottom: 16 },
  benefitRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 6 },
  benefitCheck: { fontSize: 13, color: "#22C55E", fontWeight: "700", marginRight: 8, marginTop: 1 },
  benefitText: { fontSize: 14, color: "#374151", flex: 1, lineHeight: 20 },
  tierMsgBox: { borderRadius: 8, padding: 10, marginBottom: 12 },
  tierMsgText: { fontSize: 13, fontWeight: "500" },
  subscribeBtn: {
    backgroundColor: KOFI_RED, borderRadius: 25,
    paddingVertical: 12, alignItems: "center",
  },
  subscribeBtnDisabled: { backgroundColor: "#ccc" },
  subscribeBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
