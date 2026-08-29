import { fetchApi } from "./api";
import { User } from "@/types";

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await fetchApi<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (typeof window !== "undefined") {
      localStorage.setItem("civicfix_token", res.access_token);
      localStorage.setItem("civicfix_user", JSON.stringify(res.user));
    }
    return res;
  },

  async register(data: {
    email: string;
    password: string;
    full_name: string;
    role?: string;
    phone?: string;
  }): Promise<AuthResponse> {
    const res = await fetchApi<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
    if (typeof window !== "undefined") {
      localStorage.setItem("civicfix_token", res.access_token);
      localStorage.setItem("civicfix_user", JSON.stringify(res.user));
    }
    return res;
  },

  async getMe(): Promise<User> {
    return await fetchApi<User>("/auth/me");
  },

  logout(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("civicfix_token");
      localStorage.removeItem("civicfix_user");
    }
  },

  getCurrentUser(): User | null {
    if (typeof window === "undefined") return null;
    const userStr = localStorage.getItem("civicfix_user");
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("civicfix_token");
  },
};
