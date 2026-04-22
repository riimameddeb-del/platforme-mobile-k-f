// Web storage — uses localStorage for reliability (survives page refresh)
export const TokenStorage = {
  async setToken(key: string, value: string): Promise<void> {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.error("Failed to set token:", error);
    }
  },

  async getToken(key: string): Promise<string | null> {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error("Failed to get token:", error);
      return null;
    }
  },

  async removeToken(key: string): Promise<void> {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error("Failed to remove token:", error);
    }
  },

  async clear(): Promise<void> {
    try {
      localStorage.removeItem("jwt");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("demo_user");
    } catch (error) {
      console.error("Failed to clear tokens:", error);
    }
  },
};
