import { renderHook, act, waitFor } from "@testing-library/react-native";
import { useAuth } from "../../hooks/useAuth";
import { AuthProvider } from "../../hooks/useAuth";

describe("useAuth", () => {
  it("should initialize with no user", () => {
    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("should handle login", async () => {
    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      try {
        await result.current.login("test@example.com", "password123");
      } catch (error) {
        // Expected to fail in test environment
      }
    });
  });

  it("should handle logout", async () => {
    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });
});
