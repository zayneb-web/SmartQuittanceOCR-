import axios from "axios";

const instance = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  withCredentials: true,
});

instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor to handle authentication errors
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error("Authentication error (401):", error);
    }

    if (error.response?.status === 403) {
      console.error("Forbidden error (403):", error);
    }

    return Promise.reject(error);
  }
);

export default instance;
