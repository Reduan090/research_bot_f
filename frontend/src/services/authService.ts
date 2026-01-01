import api from "../lib/api";
import type { User } from "../types/tooling";

const ACCESS_TOKEN_KEY = "access_token";
const USER_KEY = "scholar_user";

type LoginResponse = {
  access_token?: string;
  token_type?: string;
};

type BackendMeResponse = {
  username: string;
  user_id: number;
};

function toUser(me: BackendMeResponse): User {
  return {
    id: String(me.user_id),
    email: me.username,
    name: me.username.includes("@") ? me.username.split("@")[0] : me.username,
  };
}

export const authService = {
  signup: async (_name: string, email: string, password: string): Promise<User> => {
    const response = await api.post<LoginResponse>("/api/auth/signup", {
      username: email,
      password,
    });

    const token = response.data.access_token;
    if (!token) {
      throw new Error("Signup succeeded but token was missing in response");
    }
    localStorage.setItem(ACCESS_TOKEN_KEY, token);

    const me = await api.get<BackendMeResponse>("/api/auth/me");
    const user = toUser(me.data);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  login: async (email: string, password: string): Promise<User> => {
    const response = await api.post<LoginResponse>("/api/auth/login", {
      username: email,
      password,
    });

    const token = response.data.access_token;
    if (!token) {
      throw new Error("Login succeeded but token was missing in response");
    }

    localStorage.setItem(ACCESS_TOKEN_KEY, token);

    const me = await api.get<BackendMeResponse>("/api/auth/me");
    const user = toUser(me.data);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  logout: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getAccessToken: (): string | null => {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(USER_KEY);
    return data ? (JSON.parse(data) as User) : null;
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem(ACCESS_TOKEN_KEY);
  },
};
