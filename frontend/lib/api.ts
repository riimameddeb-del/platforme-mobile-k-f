import axios, { AxiosInstance, AxiosError } from "axios";
import { TokenStorage } from "./storage";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  "http://localhost:3000/api/v1";

let apiClient: AxiosInstance;
let refreshPromise: Promise<string | null> | null = null;

export const initializeApi = (getRefreshToken: () => Promise<string | null>) => {
  apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
  });

  // Request interceptor: add JWT to Authorization header
  apiClient.interceptors.request.use(
    async (config) => {
      const token = await TokenStorage.getToken("jwt");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor: handle 401 and refresh token
  apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as any;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        // Prevent multiple refresh attempts
        if (!refreshPromise) {
          refreshPromise = getRefreshToken();
        }

        try {
          const newToken = await refreshPromise;
          refreshPromise = null;

          if (newToken) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          } else {
            // Redirect to login if refresh fails
            throw new Error("Token refresh failed");
          }
        } catch (refreshError) {
          refreshPromise = null;
          await TokenStorage.clear();
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
  );

  return apiClient;
};

export const getApi = (): AxiosInstance => {
  if (!apiClient) {
    // Auto-initialize with a no-op refresh if not yet initialized
    initializeApi(async () => null);
  }
  return apiClient;
};

export default apiClient;
