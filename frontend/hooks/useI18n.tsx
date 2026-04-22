import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { initializeI18n, changeLocale as changeLocaleLib, t as tLib, getCurrentLocale } from "../lib/i18n";

interface I18nContextType {
  locale: string;
  t: (key: string, options?: any) => string;
  changeLocale: (locale: string) => Promise<void>;
  isLoading: boolean;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [locale, setLocale] = useState("en");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const initialLocale = await initializeI18n();
      setLocale(initialLocale);
      setIsLoading(false);
    };

    init();
  }, []);

  const changeLocale = async (newLocale: string) => {
    await changeLocaleLib(newLocale);
    setLocale(newLocale);
  };

  const t = (key: string, options?: any) => {
    return tLib(key, options);
  };

  return (
    <I18nContext.Provider value={{ locale, t, changeLocale, isLoading }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return context;
};
