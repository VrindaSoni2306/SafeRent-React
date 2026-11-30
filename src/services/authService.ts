
import api from "./api";

export interface SignupData {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: string;
}

export interface LoginData {
  email: string;
  password: string;
  role: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  role: string;
}

// Signup API
export const signupUser = async (data: SignupData) => {
  const response = await api.post("/auth/signup", data);
  return response.data;
};

// Login API
export const loginUser = async (data: LoginData) => {
  const response = await api.post<AuthResponse>(
    "/auth/login",
    data
  );

  return response.data;
};
