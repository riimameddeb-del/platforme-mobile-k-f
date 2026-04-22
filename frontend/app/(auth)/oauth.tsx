import { useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";
import { useRouter } from "expo-router";
import { useAuth } from "../../hooks/useAuth";

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || "";
const GITHUB_CLIENT_ID = process.env.EXPO_PUBLIC_GITHUB_CLIENT_ID || "";

export default function OAuthScreen() {
  const router = useRouter();

  const handleGoogleLogin = async () => {
    try {
      const redirectUrl = AuthSession.getRedirectUrl();
      const result = await AuthSession.startAsync({
        authUrl: `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${redirectUrl}&response_type=code&scope=openid%20profile%20email`,
        returnUrl: redirectUrl,
      });
      if (result.type === "success") {
        router.replace("/");
      }
    } catch (error) {
      console.error("Google OAuth error:", error);
    }
  };

  const handleGithubLogin = async () => {
    try {
      const redirectUrl = AuthSession.getRedirectUrl();
      const result = await AuthSession.startAsync({
        authUrl: `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${redirectUrl}&scope=user:email`,
        returnUrl: redirectUrl,
      });
      if (result.type === "success") {
        router.replace("/");
      }
    } catch (error) {
      console.error("GitHub OAuth error:", error);
    }
  };

  return (
    <ScrollView style={styles.scroll}>
      <View style={styles.container}>
        <Text style={styles.title}>Connexion OAuth</Text>
        <Text style={styles.subtitle}>Connectez-vous avec un compte externe</Text>

        <TouchableOpacity style={styles.googleBtn} onPress={handleGoogleLogin} activeOpacity={0.85}>
          <Text style={styles.btnText}>🔵 Continuer avec Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.githubBtn} onPress={handleGithubLogin} activeOpacity={0.85}>
          <Text style={styles.btnText}>⚫ Continuer avec GitHub</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.85}>
          <Text style={styles.backBtnText}>← Retour</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, justifyContent: "center", paddingHorizontal: 24, paddingTop: 80 },
  title: { fontSize: 28, fontWeight: "700", color: "#111827", marginBottom: 6 },
  subtitle: { fontSize: 15, color: "#6b7280", marginBottom: 32 },
  googleBtn: {
    backgroundColor: "#2563EB", borderRadius: 10,
    paddingVertical: 14, alignItems: "center", marginBottom: 12,
  },
  githubBtn: {
    backgroundColor: "#1f2937", borderRadius: 10,
    paddingVertical: 14, alignItems: "center", marginBottom: 24,
  },
  btnText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  backBtn: { alignItems: "center", paddingVertical: 12 },
  backBtnText: { fontSize: 14, color: "#6b7280" },
});
