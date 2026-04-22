import { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Linking,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../hooks/useAuth";

const BACKEND_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL?.replace("/api/v1", "") ||
  "http://localhost:3000";

export default function LoginScreen() {
  // Use refs as source of truth — avoids autofill issues on web
  const emailRef = useRef("");
  const passwordRef = useRef("");
  // Also keep state for controlled display
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { login } = useAuth();
  const router = useRouter();

  const handleEmailChange = (val: string) => {
    emailRef.current = val;
    setEmail(val);
  };

  const handlePasswordChange = (val: string) => {
    passwordRef.current = val;
    setPassword(val);
  };

  const handleLogin = async () => {
    setErrorMsg(null);

    // Use ref values — always up to date even with autofill
    const finalEmail = emailRef.current.trim();
    const finalPassword = passwordRef.current.trim();

    if (!finalEmail || !finalPassword) {
      setErrorMsg("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    try {
      await login(finalEmail, finalPassword);
    } catch (error: any) {
      console.error("Login error:", error);
      const msg =
        error.response?.data?.error?.message ||
        error.message ||
        "Connexion échouée — vérifiez que le serveur est démarré";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Brand */}
        <View style={styles.brandRow}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>☕</Text>
          </View>
          <Text style={styles.brandName}>Ko-Fi</Text>
        </View>

        <Text style={styles.title}>Bienvenue</Text>
        <Text style={styles.subtitle}>Connectez-vous à votre compte</Text>

        {/* Error banner */}
        {errorMsg && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>⚠ {errorMsg}</Text>
          </View>
        )}

        {/* Email */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="vous@exemple.com"
            placeholderTextColor="#9ca3af"
            value={email}
            onChangeText={handleEmailChange}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            editable={!loading}
            // Web-specific: allow autofill to trigger onChangeText
            {...(Platform.OS === "web" ? {
              onBlur: (e: any) => {
                const val = e?.nativeEvent?.text ?? e?.target?.value ?? "";
                if (val) { emailRef.current = val; setEmail(val); }
              },
            } : {})}
          />
        </View>

        {/* Password */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Mot de passe</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#9ca3af"
            value={password}
            onChangeText={handlePasswordChange}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            editable={!loading}
            {...(Platform.OS === "web" ? {
              onBlur: (e: any) => {
                const val = e?.nativeEvent?.text ?? e?.target?.value ?? "";
                if (val) { passwordRef.current = val; setPassword(val); }
              },
            } : {})}
          />
        </View>

        {/* Login button */}
        <TouchableOpacity
          style={[styles.primaryBtn, loading && styles.primaryBtnDisabled]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.primaryBtnText}>Se connecter</Text>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>ou</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* OAuth buttons */}
        <TouchableOpacity
          style={styles.oauthBtn}
          activeOpacity={0.85}
          onPress={() =>
            Linking.openURL(`${BACKEND_URL}/api/v1/auth/oauth/google`)
          }
        >
          <Text style={styles.oauthBtnText}>🔵 Continuer avec Google</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.oauthBtn, { marginTop: 12 }]}
          activeOpacity={0.85}
          onPress={() =>
            Linking.openURL(`${BACKEND_URL}/api/v1/auth/oauth/github`)
          }
        >
          <Text style={styles.oauthBtnText}>⚫ Continuer avec GitHub</Text>
        </TouchableOpacity>

        {/* Register link */}
        <View style={styles.registerRow}>
          <Text style={styles.registerText}>Pas encore de compte ?{"  "}</Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
            <Text style={styles.registerLink}>S'inscrire</Text>
          </TouchableOpacity>
        </View>

        {/* Demo accounts hint */}
        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>🧪 Comptes de démonstration</Text>
          <TouchableOpacity onPress={() => { setEmail("creator@demo.com"); setPassword("demo1234"); emailRef.current = "creator@demo.com"; passwordRef.current = "demo1234"; }}>
            <Text style={styles.demoItem}>👑 Créateur — creator@demo.com / demo1234</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setEmail("supporter@demo.com"); setPassword("demo1234"); emailRef.current = "supporter@demo.com"; passwordRef.current = "demo1234"; }}>
            <Text style={styles.demoItem}>💙 Supporter — supporter@demo.com / demo1234</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: { flex: 1, backgroundColor: "#ffffff" },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 40,
  },
  brandRow: { flexDirection: "row", alignItems: "center", marginBottom: 40 },
  logoBox: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: "#000", justifyContent: "center",
    alignItems: "center", marginRight: 10,
  },
  logoText: { fontSize: 22 },
  brandName: { fontSize: 24, fontWeight: "700", color: "#111827" },
  title: { fontSize: 28, fontWeight: "700", color: "#111827", marginBottom: 6 },
  subtitle: { fontSize: 15, color: "#6b7280", marginBottom: 24 },
  errorBanner: {
    backgroundColor: "#fef2f2", borderWidth: 1, borderColor: "#fca5a5",
    borderRadius: 10, padding: 12, marginBottom: 16,
  },
  errorBannerText: { color: "#dc2626", fontSize: 14, fontWeight: "500" },
  fieldGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: "600", color: "#374151", marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: "#111827", backgroundColor: "#f9fafb",
  },
  primaryBtn: {
    backgroundColor: "#111827", borderRadius: 10,
    paddingVertical: 14, alignItems: "center",
    marginTop: 8, marginBottom: 24,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 4, elevation: 3,
  },
  primaryBtnDisabled: { backgroundColor: "#6b7280" },
  primaryBtnText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
  dividerRow: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#e5e7eb" },
  dividerText: { marginHorizontal: 12, fontSize: 13, color: "#9ca3af" },
  oauthBtn: {
    borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10,
    paddingVertical: 13, alignItems: "center", backgroundColor: "#ffffff",
  },
  oauthBtnText: { fontSize: 15, fontWeight: "500", color: "#374151" },
  registerRow: {
    flexDirection: "row", justifyContent: "center",
    alignItems: "center", marginTop: 32,
  },
  registerText: { fontSize: 14, color: "#6b7280" },
  registerLink: { fontSize: 14, fontWeight: "700", color: "#111827" },
  demoBox: {
    marginTop: 24, backgroundColor: "#F0FDF4",
    borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: "#86efac",
  },
  demoTitle: { fontSize: 13, fontWeight: "700", color: "#166534", marginBottom: 10 },
  demoItem: { fontSize: 12, color: "#166534", marginBottom: 6, lineHeight: 18 },
});
