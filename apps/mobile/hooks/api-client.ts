import AsyncStorage from "@react-native-async-storage/async-storage";
// Copiado de packages/utils/src/api-client.ts
interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  user_type?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  userType: "client" | "designer";
  createdAt: string;
}

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string = "http://10.0.2.2:3001/api") {
    this.baseURL = baseURL;
    // Recuperar token do AsyncStorage se disponível
    this.loadToken();
  }

  private async loadToken() {
    try {
      const token = await AsyncStorage.getItem("modify_token");
      if (token) this.token = token;
    } catch {}
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: any = {
      "Content-Type": "application/json",
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
      ...options.headers,
    };
    const config: RequestInit = {
      headers,
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Request failed");
      }

      return data;
    } catch (error) {
      console.error("API Request failed:", error);
      throw error;
    }
  }

  // Auth methods
  async login(
    credentials: LoginCredentials
  ): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await this.request<{ user: User; token: string }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify(credentials),
      }
    );

    if (response.data?.token) {
      await this.setToken(response.data.token);
    }

    return response;
  }

  async register(
    userData: RegisterData
  ): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await this.request<{ user: User; token: string }>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify(userData),
      }
    );

    if (response.data?.token) {
      await this.setToken(response.data.token);
    }

    return response;
  }

  async logout(): Promise<void> {
    await this.clearToken();
  }

  async getProfile(): Promise<ApiResponse<User>> {
    return this.request<User>("/users/profile");
  }

  // Token management
  async setToken(token: string): Promise<void> {
    this.token = token;
    try {
      await AsyncStorage.setItem("modify_token", token);
    } catch {}
  }

  async clearToken(): Promise<void> {
    this.token = null;
    try {
      await AsyncStorage.removeItem("modify_token");
    } catch {}
  }

  async getToken(): Promise<string | null> {
    if (!this.token) {
      try {
        this.token = await AsyncStorage.getItem("modify_token");
      } catch {}
    }
    return this.token;
  }

  // Health check
  async healthCheck(): Promise<
    ApiResponse<{ status: string; timestamp: string }>
  > {
    return fetch(`${this.baseURL.replace("/api", "")}/health`)
      .then((res) => res.json())
      .catch(() => ({ error: "Backend not available" }));
  }

  // Password recovery
  async forgotPassword(email: string): Promise<ApiResponse> {
    return this.request("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async verifyResetCode(email: string, code: string): Promise<ApiResponse> {
    return this.request("/auth/verify-reset-code", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    });
  }

  async resetPassword(
    email: string,
    code: string,
    new_password: string
  ): Promise<ApiResponse> {
    return this.request("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email, code, new_password }),
    });
  }
}

export const apiClient = new ApiClient();
export type { ApiResponse, LoginCredentials, RegisterData, User };
