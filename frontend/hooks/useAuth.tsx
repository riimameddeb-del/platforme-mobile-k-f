import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { useRouter, useSegments } from "expo-router";
import { getApi, initializeApi } from "../lib/api";
import { TokenStorage } from "../lib/storage";

interface User {
  id: string;
  email: string;
  role: "supporter" | "creator" | "admin";
  emailVerified: boolean;
  locale: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string, role: string) => Promise<void>;
  refreshToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ── Demo accounts (work without backend) ──────────────────
const DEMO_USERS: Record<string, User & { password: string }> = {
  "creator@demo.com": {
    id: "demo-creator-1",
    email: "creator@demo.com",
    password: "demo1234",
    role: "creator",
    emailVerified: true,
    locale: "fr",
  },
  "supporter@demo.com": {
    id: "demo-supporter-1",
    email: "supporter@demo.com",
    password: "demo1234",
    role: "supporter",
    emailVerified: true,
    locale: "fr",
  },
  "admin@demo.com": {
    id: "demo-admin-1",
    email: "admin@demo.com",
    password: "demo1234",
    role: "admin",
    emailVerified: true,
    locale: "fr",
  },
};
// ──────────────────────────────────────────────────────────

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();
  const userRef = useRef<User | null>(null);

  useEffect(() => { userRef.current = user; }, [user]);

  useEffect(() => {
    initializeApi(refreshToken);
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check for demo session first
        const demoEmail = await TokenStorage.getToken("demo_user");
        if (demoEmail && DEMO_USERS[demoEmail]) {
          const { password, ...demoUser } = DEMO_USERS[demoEmail];
          setUser(demoUser);
          setIsLoading(false);
          return;
        }

        const token = await TokenStorage.getToken("jwt");
        if (token) {
          const api = getApi();
          const response = await api.get("/auth/me");
          setUser(response.data.user);
        }
      } catch (error) {
        console.warn("Auth check failed — using demo mode");
        await TokenStorage.clear();
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  // Auth guard
  useEffect(() => {
    if (isLoading) return;
    const inAuthGroup = segments[0] === "(auth)";
    if (!user && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (user && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [user, segments, isLoading]);

  const login = async (email: string, password: string) => {
    const emailLower = email.toLowerCase().trim();

    // ── Demo login (no backend needed) ──
    const demoUser = DEMO_USERS[emailLower];
    if (demoUser && demoUser.password === password) {
      const { password: _, ...userData } = demoUser;
      await TokenStorage.setToken("demo_user", emailLower);
      setUser(userData);
      router.replace("/(tabs)");
      return;
    }

    // ── Real backend login ──
    try {
      const api = getApi();
      const response = await api.post("/auth/login", { email: emailLower, password }, {
        headers: { "x-client-type": "native" },
      });
      const accessToken = response.data.accessToken || response.data.jwt;
      const rt = response.data.refreshToken;
      const userData = response.data.user;
      if (accessToken) await TokenStorage.setToken("jwt", accessToken);
      if (rt) await TokenStorage.setToken("refreshToken", rt);
      if (userData) {
        setUser(userData);
      } else {
        const meResponse = await api.get("/auth/me");
        setUser(meResponse.data.user);
      }
      router.replace("/(tabs)");
    } catch (error: any) {
      throw error;
    }
  };

  const register = async (email: string, password: string, role: string) => {
    try {
      const api = getApi();
      await api.post("/auth/register", { email, password, role });
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || "Registration failed");
    }
  };

  const logout = async () => {
    try {
      const demoEmail = await TokenStorage.getToken("demo_user");
      if (!demoEmail) {
        const api = getApi();
        const storedRefreshToken = await TokenStorage.getToken("refreshToken");
        await api.post("/auth/logout", { refreshToken: storedRefreshToken }, {
          headers: { "x-client-type": "native" },
        });
      }
    } catch (error) {
      console.warn("Logout error:", error);
    } finally {
      await TokenStorage.clear();
      setUser(null);
      router.replace("/(auth)/login");
    }
  };

  const refreshToken = async (): Promise<string | null> => {
    try {
      // Demo users don't need token refresh
      const demoEmail = await TokenStorage.getToken("demo_user");
      if (demoEmail) return "demo-token";

      const storedRefreshToken = await TokenStorage.getToken("refreshToken");
      const storedUserId = userRef.current?.id;
      if (!storedRefreshToken || !storedUserId) return null;

      const api = getApi();
      const response = await api.post("/auth/refresh", {
        refreshToken: storedRefreshToken,
        userId: storedUserId,
      }, {
        headers: { "x-client-type": "native" },
      });
      const { accessToken, refreshToken: rt } = response.data;
      if (accessToken) await TokenStorage.setToken("jwt", accessToken);
      if (rt) await TokenStorage.setToken("refreshToken", rt);
      return accessToken;
    } catch (error) {
      console.warn("Token refresh failed");
      return null;
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout, register, refreshToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
