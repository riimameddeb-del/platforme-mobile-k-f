import { useState } from "react";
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
import { useI18n } from "../../hooks/useI18n";

const BACKEND_URL = process.env.EXPO_PUBLIC_SOCKET_URL?.replace("/api/v1", "") || "http://localhost:3000";

export default function RegisterScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"supporter" | "creator">("supporter");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const { register } = useAuth();
  const { t } = useI18n();
  const router = useRouter();

  const handleRegister = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email || !password || !confirmPassword) {
      setErrorMsg("Veuillez remplir tous les champs");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Les mots de passe ne correspondent pas");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Le mot de passe doit contenir au moins 8 caractères");
      return;
    }

    setLoading(true);
    try {
      await register(email, password, role);
      setSuccessMsg("Inscription réussie ! Vérifiez votre email puis connectez-vous.");
      // Redirect after 2 seconds
      setTimeout(() => router.replace("/(auth)/login"), 2500);
    } catch (error: any) {
      setErrorMsg(error.message || "Inscription échouée");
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

        <Text style={styles.title}>Créer un compte</Text>
        <Text style={styles.subtitle}>Rejoignez des milliers de créateurs</Text>

        {/* Success banner */}
        {successMsg && (
          <View style={styles.successBanner}>
            <Text style={styles.successBannerText}>✓ {successMsg}</Text>
          </View>
        )}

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
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            editable={!loading}
          />
        </View>

        {/* Password */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Mot de passe</Text>
          <TextInput
            style={styles.input}
            placeholder="Min. 8 caractères"
            placeholderTextColor="#9ca3af"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />
        </View>

        {/* Confirm password */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Confirmer le mot de passe</Text>
          <TextInput
            style={styles.input}
            placeholder="Répétez le mot de passe"
            placeholderTextColor="#9ca3af"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            editable={!loading}
          />
        </View>

        {/* Role selector */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Je suis…</Text>
          <View style={styles.roleRow}>
            {(["supporter", "creator"] as const).map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.roleBtn, role === r && styles.roleBtnActive]}
                onPress={() => setRole(r)}
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text style={[styles.roleBtnText, role === r && styles.roleBtnTextActive]}>
                  {r === "supporter" ? "Supporter" : "Créateur"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.primaryBtn, loading && styles.primaryBtnDisabled]}
          onPress={handleRegister}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.primaryBtnText}>S'inscrire</Text>
          )}
        </TouchableOpacity>

        {/* Login link */}
        <View style={styles.loginRow}>
          <Text style={styles.loginText}>Déjà un compte ?{"  "}</Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
            <Text style={styles.loginLink}>Se connecter</Text>
          </TouchableOpacity>
        </View>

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
          onPress={() => Linking.openURL(`${BACKEND_URL}/api/v1/auth/oauth/google`)}
        >
          <Text style={styles.oauthBtnText}>🔵 Continuer avec Google</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.oauthBtn, { marginTop: 12 }]}
          activeOpacity={0.85}
          onPress={() => Linking.openURL(`${BACKEND_URL}/api/v1/auth/oauth/github`)}
        >
          <Text style={styles.oauthBtnText}>⚫ Continuer avec GitHub</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: { flex: 1, backgroundColor: "#ffffff" },
  scrollContent: {
    flexGrow: 1, paddingHorizontal: 24,
    paddingTop: 64, paddingBottom: 40,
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
  successBanner: {
    backgroundColor: "#f0fdf4", borderWidth: 1, borderColor: "#86efac",
    borderRadius: 10, padding: 12, marginBottom: 16,
  },
  successBannerText: { color: "#166534", fontSize: 14, fontWeight: "500" },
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
  roleRow: { flexDirection: "row", gap: 12 },
  roleBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    borderWidth: 1, borderColor: "#d1d5db",
    alignItems: "center", backgroundColor: "#f9fafb",
  },
  roleBtnActive: { backgroundColor: "#111827", borderColor: "#111827" },
  roleBtnText: { fontSize: 14, fontWeight: "600", color: "#374151" },
  roleBtnTextActive: { color: "#ffffff" },
  primaryBtn: {
    backgroundColor: "#111827", borderRadius: 10,
    paddingVertical: 14, alignItems: "center",
    marginTop: 8, marginBottom: 24,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 4, elevation: 3,
  },
  primaryBtnDisabled: { backgroundColor: "#6b7280" },
  primaryBtnText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
  loginRow: {
    flexDirection: "row", justifyContent: "center",
    alignItems: "center", marginTop: 8,
  },
  loginText: { fontSize: 14, color: "#6b7280" },
  loginLink: { fontSize: 14, fontWeight: "700", color: "#111827" },
  dividerRow: { flexDirection: "row", alignItems: "center", marginTop: 24, marginBottom: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#e5e7eb" },
  dividerText: { marginHorizontal: 12, fontSize: 13, color: "#9ca3af" },
  oauthBtn: {
    borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10,
    paddingVertical: 13, alignItems: "center", backgroundColor: "#ffffff",
  },
  oauthBtnText: { fontSize: 15, fontWeight: "500", color: "#374151" },
});
