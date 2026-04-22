import "../global.css";
import { Slot } from "expo-router";
import { AuthProvider } from "../hooks/useAuth";
import { I18nProvider } from "../hooks/useI18n";

export default function RootLayout() {
  return (
    <I18nProvider>
      <AuthProvider>
        <Slot />
      </AuthProvider>
    </I18nProvider>
  );
}
