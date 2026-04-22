import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, StyleSheet, Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { getApi } from "../../../lib/api";

const KOFI_RED = "#FF5E5B";

interface Post {
  id: string;
  title: string;
  body?: string;
  status: string;
  visibility: string;
  createdAt: string;
}

const DEMO_POSTS: Post[] = [
  {
    id: "demo-1",
    title: "Bienvenue sur ma page Ko-Fi ! ☕",
    body: "Merci de me soutenir. Chaque café compte et m'aide à continuer à créer du contenu de qualité pour vous.",
    status: "published",
    visibility: "public",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-2",
    title: "Contenu exclusif pour mes membres ⭐",
    body: "Ce contenu est réservé à mes abonnés. Merci pour votre soutien !",
    status: "published",
    visibility: "supporters_only",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-3",
    title: "Nouveau projet en cours 🎨",
    body: "Je travaille sur quelque chose de spécial. Restez connectés !",
    status: "draft",
    visibility: "public",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const VISIBILITY_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  public:          { label: "Public",     color: "#166534", bg: "#F0FDF4" },
  supporters_only: { label: "Supporters", color: "#1D4ED8", bg: "#EFF8FF" },
  tier:            { label: "Membres",    color: "#7E22CE", bg: "#FDF4FF" },
};

const STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  published: { label: "Publié",    color: "#166534", bg: "#F0FDF4" },
  draft:     { label: "Brouillon", color: "#92400E", bg: "#FFFBEB" },
  scheduled: { label: "Planifié",  color: "#1D4ED8", bg: "#EFF8FF" },
};

export default function PostsScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const api = getApi();
        const response = await api.get("/posts");
        const fetched = response.data.posts || [];
        setPosts(fetched.length > 0 ? fetched : DEMO_POSTS);
      } catch {
        setPosts(DEMO_POSTS);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleDelete = (post: Post) => {
    if (post.id.startsWith("demo-")) {
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
      return;
    }
    Alert.alert("Supprimer la publication", `Supprimer "${post.title}" ?`, [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer", style: "destructive",
        onPress: async () => {
          setDeletingId(post.id);
          try {
            const api = getApi();
            await api.delete(`/posts/${post.id}`);
            setPosts((prev) => prev.filter((p) => p.id !== post.id));
          } catch {
            Alert.alert("Erreur", "Impossible de supprimer la publication");
          } finally {
            setDeletingId(null);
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
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Retour</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Publications</Text>
        </View>
        <TouchableOpacity
          style={styles.newBtn}
          onPress={() => router.push("/(tabs)/dashboard/posts-detail")}
          activeOpacity={0.85}
        >
          <Text style={styles.newBtnText}>+ Nouvelle</Text>
        </TouchableOpacity>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statPill}>
          <Text style={styles.statNum}>{posts.filter((p) => p.status === "published").length}</Text>
          <Text style={styles.statLbl}>Publiées</Text>
        </View>
        <View style={styles.statPill}>
          <Text style={styles.statNum}>{posts.filter((p) => p.status === "draft").length}</Text>
          <Text style={styles.statLbl}>Brouillons</Text>
        </View>
        <View style={styles.statPill}>
          <Text style={styles.statNum}>{posts.length}</Text>
          <Text style={styles.statLbl}>Total</Text>
        </View>
      </View>

      {posts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>✍️</Text>
          <Text style={styles.emptyTitle}>Aucune publication</Text>
          <Text style={styles.emptySub}>Créez votre première publication pour engager vos supporters</Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => router.push("/(tabs)/dashboard/posts-detail")}
            activeOpacity={0.85}
          >
            <Text style={styles.emptyBtnText}>Créer une publication</Text>
          </TouchableOpacity>
        </View>
      ) : (
        posts.map((post) => {
          const vis = VISIBILITY_LABELS[post.visibility] ?? { label: post.visibility, color: "#555", bg: "#f3f4f6" };
          const sta = STATUS_LABELS[post.status] ?? { label: post.status, color: "#555", bg: "#f3f4f6" };
          const isDeleting = deletingId === post.id;
          return (
            <View key={post.id} style={styles.card}>
              <View style={styles.cardBadges}>
                <View style={[styles.badge, { backgroundColor: sta.bg }]}>
                  <Text style={[styles.badgeText, { color: sta.color }]}>{sta.label}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: vis.bg }]}>
                  <Text style={[styles.badgeText, { color: vis.color }]}>{vis.label}</Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>{post.title}</Text>
              {post.body ? (
                <Text style={styles.cardBody} numberOfLines={2}>{post.body}</Text>
              ) : null}
              <Text style={styles.cardDate}>
                {new Date(post.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
              </Text>
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => router.push("/(tabs)/dashboard/posts-detail")}
                  activeOpacity={0.85}
                >
                  <Text style={styles.editBtnText}>✏️ Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.deleteBtn, isDeleting && styles.deleteBtnDisabled]}
                  onPress={() => handleDelete(post)}
                  disabled={isDeleting}
                  activeOpacity={0.85}
                >
                  {isDeleting
                    ? <ActivityIndicator size="small" color="#DC2626" />
                    : <Text style={styles.deleteBtnText}>🗑 Supprimer</Text>}
                </TouchableOpacity>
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
  newBtn: {
    backgroundColor: KOFI_RED, borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  newBtnText: { color: "#fff", fontSize: 13, fontWeight: "700" },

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
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  cardBadges: { flexDirection: "row", gap: 6, marginBottom: 8 },
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: "600" },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#111", marginBottom: 6 },
  cardBody: { fontSize: 13, color: "#666", lineHeight: 18, marginBottom: 8 },
  cardDate: { fontSize: 12, color: "#aaa", marginBottom: 12 },
  cardActions: { flexDirection: "row", gap: 10 },
  editBtn: {
    flex: 1, borderWidth: 1, borderColor: "#d1d5db",
    borderRadius: 8, paddingVertical: 8, alignItems: "center",
  },
  editBtnText: { fontSize: 13, fontWeight: "600", color: "#374151" },
  deleteBtn: {
    flex: 1, backgroundColor: "#FEF2F2",
    borderRadius: 8, paddingVertical: 8, alignItems: "center",
  },
  deleteBtnDisabled: { opacity: 0.5 },
  deleteBtnText: { fontSize: 13, fontWeight: "600", color: "#DC2626" },
});
