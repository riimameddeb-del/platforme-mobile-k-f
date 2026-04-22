import { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getApi } from "../../../lib/api";

const KOFI_RED = "#FF5E5B";

interface CommissionMessage {
  id: string;
  senderName: string;
  content: string;
  createdAt: string;
}

const DEMO_MESSAGES: CommissionMessage[] = [
  {
    id: "msg-1",
    senderName: "alice@example.com",
    content: "Bonjour ! Je souhaite un portrait numérique de ma famille (4 personnes). Style semi-réaliste, fond neutre.",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "msg-2",
    senderName: "Marie Artiste",
    content: "Bonjour Alice ! Merci pour votre demande. Je serais ravie de réaliser ce portrait. Pouvez-vous m'envoyer des photos de référence ?",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "msg-3",
    senderName: "alice@example.com",
    content: "Bien sûr, je vous envoie ça par email. Merci beaucoup !",
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
];

export default function CommissionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [messages, setMessages] = useState<CommissionMessage[]>(DEMO_MESSAGES);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchMessages = async () => {
      if (!id || id.startsWith("c")) {
        // Demo commission IDs — keep demo messages
        setLoading(false);
        return;
      }
      try {
        const api = getApi();
        const response = await api.get(`/commissions/${id}`);
        const fetched = response.data.messages || [];
        if (fetched.length > 0) setMessages(fetched);
      } catch {
        // Keep demo data silently
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [id]);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    setMsg(null);

    // Demo mode: add message locally
    if (!id || id.startsWith("c")) {
      const localMsg: CommissionMessage = {
        id: `msg-local-${Date.now()}`,
        senderName: "Vous",
        content: newMessage.trim(),
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, localMsg]);
      setNewMessage("");
      return;
    }

    setSending(true);
    try {
      const api = getApi();
      await api.post(`/commissions/${id}/messages`, { content: newMessage.trim() });
      setNewMessage("");
      const response = await api.get(`/commissions/${id}`);
      const fetched = response.data.messages || [];
      if (fetched.length > 0) setMessages(fetched);
    } catch {
      setMsg({ text: "Erreur lors de l'envoi du message.", ok: false });
    } finally {
      setSending(false);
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={80}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Messages de la commission</Text>
      </View>

      {/* Messages list */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyText}>Aucun message pour l'instant</Text>
          </View>
        ) : (
          messages.map((item) => (
            <View key={item.id} style={styles.messageCard}>
              <View style={styles.messageHeader}>
                <Text style={styles.senderName}>{item.senderName}</Text>
                <Text style={styles.messageDate}>
                  {new Date(item.createdAt).toLocaleString("fr-FR", {
                    day: "numeric", month: "short",
                    hour: "2-digit", minute: "2-digit",
                  })}
                </Text>
              </View>
              <Text style={styles.messageContent}>{item.content}</Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* Message input */}
      {msg && (
        <View style={[styles.msgBox, { backgroundColor: msg.ok ? "#F0FDF4" : "#FEF2F2" }]}>
          <Text style={[styles.msgText, { color: msg.ok ? "#166534" : "#DC2626" }]}>{msg.text}</Text>
        </View>
      )}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Écrire un message..."
          placeholderTextColor="#9ca3af"
          value={newMessage}
          onChangeText={setNewMessage}
          editable={!sending}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!newMessage.trim() || sending) && styles.sendBtnDisabled]}
          onPress={handleSendMessage}
          disabled={!newMessage.trim() || sending}
          activeOpacity={0.85}
        >
          {sending
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={styles.sendBtnText}>Envoyer</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9F9F9" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },

  header: {
    backgroundColor: "#fff", paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  backBtn: { marginBottom: 8 },
  backBtnText: { fontSize: 14, color: "#888" },
  title: { fontSize: 18, fontWeight: "700", color: "#111" },

  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 8 },

  emptyState: { alignItems: "center", paddingTop: 60 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 15, color: "#888" },

  messageCard: {
    backgroundColor: "#fff", borderRadius: 12, padding: 14,
    marginBottom: 10, shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1,
  },
  messageHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 6,
  },
  senderName: { fontSize: 13, fontWeight: "700", color: "#111" },
  messageDate: { fontSize: 11, color: "#aaa" },
  messageContent: { fontSize: 14, color: "#374151", lineHeight: 20 },

  msgBox: { marginHorizontal: 16, marginBottom: 8, borderRadius: 8, padding: 10 },
  msgText: { fontSize: 13, fontWeight: "500" },

  inputRow: {
    flexDirection: "row", gap: 10,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: "#f0f0f0",
  },
  input: {
    flex: 1, borderWidth: 1, borderColor: "#d1d5db",
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10,
    fontSize: 14, color: "#111", backgroundColor: "#f9fafb",
    maxHeight: 100,
  },
  sendBtn: {
    backgroundColor: KOFI_RED, borderRadius: 20,
    paddingHorizontal: 16, justifyContent: "center", alignItems: "center",
  },
  sendBtnDisabled: { backgroundColor: "#ccc" },
  sendBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
});
