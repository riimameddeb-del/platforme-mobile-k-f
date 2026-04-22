import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { getApi } from "../../lib/api";

const KOFI_RED = "#FF5E5B";

interface Creator {
  id: string;
  slug: string;
  displayName: string;
  bio: string;
  currency?: string;
}

const CATEGORIES = ["Tous", "Art", "Musique", "Gaming", "Écriture", "Photo", "Tech"];

const DEMO_CREATORS: Creator[] = [
  { id: "1", slug: "marie-art",      displayName: "Marie Artiste",    bio: "Illustratrice passionnée, je crée des univers colorés et poétiques. 🎨",    currency: "€" },
  { id: "2", slug: "techcreator",    displayName: "TechCreator",      bio: "Tutoriels tech, dev web et open source. Rejoignez la communauté ! 💻",      currency: "€" },
  { id: "3", slug: "music-by-leo",   displayName: "Music by Léo",     bio: "Compositeur indépendant — musiques pour films, jeux et podcasts. 🎵",       currency: "€" },
  { id: "4", slug: "gamer-pro",      displayName: "GamerPro",         bio: "Streams quotidiens, guides et analyses gaming. GG ! 🎮",                    currency: "€" },
  { id: "5", slug: "clara-writes",   displayName: "Clara Writes",     bio: "Romans, nouvelles et poésie. Abonnez-vous pour lire en avant-première. ✍️", currency: "€" },
  { id: "6", slug: "photo-studio",   displayName: "Photo Studio",     bio: "Photographe professionnel — portraits, paysages et tutoriels photo. 📷",    currency: "€" },
];

export default function ExploreScreen() {
  const [creators, setCreators] = useState<Creator[]>(DEMO_CREATORS);
  const [filtered, setFiltered] = useState<Creator[]>(DEMO_CREATORS);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchCreators = async () => {
      try {
        const api = getApi();
        const response = await api.get("/creators?limit=20");
        const list = response.data.creators || [];
        if (list.length > 0) {
          setCreators(list);
          setFiltered(list);
        }
      } catch {
        // Keep demo data
      }
    };
    fetchCreators();
  }, []);

  const handleSearch = (text: string) => {
    setQuery(text);
    filter(text, activeCategory);
  };

  const handleCategory = (cat: string) => {
    setActiveCategory(cat);
    filter(query, cat);
  };

  const filter = (q: string, cat: string) => {
    let list = creators;
    if (q.trim()) {
      const lower = q.toLowerCase();
      list = list.filter(
        (c) => c.displayName?.toLowerCase().includes(lower) || c.bio?.toLowerCase().includes(lower)
      );
    }
    setFiltered(list);
  };

  const getInitials = (name: string) =>
    name ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : "?";

  const getAvatarColor = (name: string) => {
    const colors = ["#FF5E5B", "#29ABE0", "#FF9F43", "#10AC84", "#5F27CD", "#EE5A24"];
    const idx = name ? name.charCodeAt(0) % colors.length : 0;
    return colors[idx];
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Explorer</Text>
        <Text style={styles.subtitle}>Découvrez des créateurs incroyables</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un créateur..."
            placeholderTextColor="#aaa"
            value={query}
            onChangeText={handleSearch}
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch("")}>
              <Text style={styles.clearBtn}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesScroll}
        contentContainerStyle={styles.categoriesContent}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, activeCategory === cat && styles.chipActive]}
            onPress={() => handleCategory(cat)}
            activeOpacity={0.8}
          >
            <Text style={[styles.chipText, activeCategory === cat && styles.chipTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results count */}
      {!loading && (
        <Text style={styles.resultsCount}>
          {filtered.length} créateur{filtered.length !== 1 ? "s" : ""}
        </Text>
      )}

      {/* Loading */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={KOFI_RED} />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>☕</Text>
          <Text style={styles.emptyTitle}>Aucun créateur trouvé</Text>
          <Text style={styles.emptySub}>
            {query ? "Essayez un autre terme de recherche" : "Soyez le premier à rejoindre !"}
          </Text>
        </View>
      )}

      {/* Creator cards */}
      {!loading && filtered.map((creator) => (
        <TouchableOpacity
          key={creator.id}
          style={styles.card}
          onPress={() => router.push(`/${creator.slug}`)}
          activeOpacity={0.9}
        >
          {/* Avatar */}
          <View style={[styles.avatar, { backgroundColor: getAvatarColor(creator.displayName) }]}>
            <Text style={styles.avatarText}>{getInitials(creator.displayName)}</Text>
          </View>

          {/* Info */}
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{creator.displayName}</Text>
            <Text style={styles.cardSlug}>ko-fi.com/{creator.slug}</Text>
            {creator.bio ? (
              <Text style={styles.cardBio} numberOfLines={2}>{creator.bio}</Text>
            ) : null}
          </View>

          {/* Support button */}
          <TouchableOpacity
            style={styles.supportBtn}
            onPress={() => router.push(`/${creator.slug}`)}
            activeOpacity={0.85}
          >
            <Text style={styles.supportBtnText}>☕</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      ))}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#F9F9F9" },
  content: { paddingBottom: 48 },

  header: {
    backgroundColor: "#fff", paddingHorizontal: 24,
    paddingTop: 24, paddingBottom: 20,
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  title: { fontSize: 26, fontWeight: "800", color: "#111", marginBottom: 4 },
  subtitle: { fontSize: 14, color: "#888" },

  searchContainer: { paddingHorizontal: 16, paddingVertical: 14, backgroundColor: "#fff" },
  searchBox: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#F3F4F6", borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: "#111" },
  clearBtn: { fontSize: 14, color: "#aaa", paddingLeft: 8 },

  categoriesScroll: { backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#f0f0f0" },
  categoriesContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20,
    backgroundColor: "#F3F4F6", borderWidth: 1, borderColor: "#E5E7EB",
  },
  chipActive: { backgroundColor: KOFI_RED, borderColor: KOFI_RED },
  chipText: { fontSize: 13, fontWeight: "500", color: "#555" },
  chipTextActive: { color: "#fff" },

  resultsCount: {
    fontSize: 13, color: "#888", paddingHorizontal: 24,
    paddingTop: 14, paddingBottom: 4,
  },

  loadingContainer: { alignItems: "center", paddingTop: 60, gap: 12 },
  loadingText: { fontSize: 14, color: "#888" },

  emptyState: { alignItems: "center", paddingTop: 60, paddingHorizontal: 40 },
  emptyIcon: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#333", marginBottom: 8 },
  emptySub: { fontSize: 14, color: "#888", textAlign: "center", lineHeight: 20 },

  card: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#fff", marginHorizontal: 16,
    marginTop: 10, borderRadius: 16, padding: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    justifyContent: "center", alignItems: "center", marginRight: 14,
  },
  avatarText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: "700", color: "#111", marginBottom: 2 },
  cardSlug: { fontSize: 12, color: "#aaa", marginBottom: 4 },
  cardBio: { fontSize: 13, color: "#666", lineHeight: 18 },
  supportBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#FFF0EF", justifyContent: "center", alignItems: "center",
  },
  supportBtnText: { fontSize: 20 },
});
