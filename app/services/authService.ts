import api from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

const authService = {
  // Register
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/register", data);

    if (response.data.success) {
      // Simpan token dan user data
      await AsyncStorage.setItem("token", response.data.data.token);
      await AsyncStorage.setItem(
        "user",
        JSON.stringify(response.data.data.user)
      );
    }

    return response.data;
  },

  // Login
  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/login", data);

    if (response.data.success) {
      // Simpan token dan user data
      await AsyncStorage.setItem("token", response.data.data.token);
      await AsyncStorage.setItem(
        "user",
        JSON.stringify(response.data.data.user)
      );
    }

    return response.data;
  },

  // Logout
  logout: async (): Promise<void> => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");
  },

  // Get current user
  getCurrentUser: async (): Promise<User | null> => {
    const userJson = await AsyncStorage.getItem("user");
    return userJson ? JSON.parse(userJson) : null;
  },

  // Check if logged in
  isLoggedIn: async (): Promise<boolean> => {
    const token = await AsyncStorage.getItem("token");
    return !!token;
  },
};

export default authService;
