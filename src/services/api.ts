
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Protected APIs ke liye JWT attach karo.
// Signup aur login public hain, unke saath JWT nahi bhejna.
api.interceptors.request.use(
  (config) => {
    const isPublicAuthRequest =
      config.url?.startsWith("/auth/signup") ||
      config.url?.startsWith("/auth/login");

    if (isPublicAuthRequest) {
      config.headers.delete("Authorization");
    } else {
      const token = localStorage.getItem("token");

      if (token) {
        config.headers.set("Authorization", `Bearer ${token}`);
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
