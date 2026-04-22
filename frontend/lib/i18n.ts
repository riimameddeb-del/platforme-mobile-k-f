import { getLocales } from "expo-localization";
import { I18n } from "i18n-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { I18nManager } from "react-native";
import Cookies from "js-cookie";

const translations = {
  en: require("../locales/en.json"),
  fr: require("../locales/fr.json"),
  ar: require("../locales/ar.json"),
};

const i18n = new I18n(translations);

// Set the locale once at the beginning of your app.
export const initializeI18n = async () => {
  // Detect device locale
  const deviceLocale = getLocales()[0]?.languageCode || "en";

  // Try to get saved locale from storage
  let savedLocale: string | null = null;

  try {
    // Try native storage first
    savedLocale = await AsyncStorage.getItem("locale");
  } catch {
    // Fall back to web cookie
    try {
      savedLocale = Cookies.get("locale") || null;
    } catch {
      // Ignore
    }
  }

  const locale = savedLocale || deviceLocale;
  const normalizedLocale = ["en", "fr", "ar"].includes(locale) ? locale : "en";

  i18n.locale = normalizedLocale;
  i18n.enableFallback = true;
  i18n.defaultLocale = "en";

  // Apply RTL for Arabic
  if (normalizedLocale === "ar") {
    I18nManager.forceRTL(true);
  } else {
    I18nManager.forceRTL(false);
  }

  return normalizedLocale;
};

export const changeLocale = async (locale: string) => {
  const normalizedLocale = ["en", "fr", "ar"].includes(locale) ? locale : "en";
  i18n.locale = normalizedLocale;

  // Persist locale
  try {
    await AsyncStorage.setItem("locale", normalizedLocale);
  } catch {
    try {
      Cookies.set("locale", normalizedLocale, { expires: 365 });
    } catch {
      // Ignore
    }
  }

  // Apply RTL for Arabic
  if (normalizedLocale === "ar") {
    I18nManager.forceRTL(true);
  } else {
    I18nManager.forceRTL(false);
  }
};

export const t = (key: string, options?: any) => {
  return i18n.t(key, options);
};

export const getCurrentLocale = () => i18n.locale;

export default i18n;
