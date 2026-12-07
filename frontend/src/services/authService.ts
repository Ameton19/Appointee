
import api from "./api";

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: "customer" | "business";
}

export interface LoginData {
  email: string;
  password: string;
}

export const registerUser = async (userData: RegisterData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

export const loginUser = async (loginData: LoginData) => {
  const response = await api.post("/auth/login", loginData);
  return response.data;
};

// Login or register using Google
export const googleLoginUser = async (credential: string) => {
  const response = await api.post("/auth/google", {
    credential,
  });

  return response.data;
};

export const getCurrentUser = async (token: string) => {
  const response = await api.get("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
