import * as SecureStore from "expo-secure-store";

export const TokenStorage = {
  async setToken(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error("Failed to set token:", error);
    }
  },

  async getToken(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error("Failed to get token:", error);
      return null;
    }
  },

  async removeToken(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error("Failed to remove token:", error);
    }
  },

  async clear(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync("jwt");
      await SecureStore.deleteItemAsync("refreshToken");
    } catch (error) {
      console.error("Failed to clear tokens:", error);
    }
  },
};
