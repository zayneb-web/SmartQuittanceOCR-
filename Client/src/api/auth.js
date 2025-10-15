import instance from "./axiosInstance";

const API_URL = "http://localhost:9000/auth";

// Super Admin Abshore signup
export const signupSuperAdminAbshore = (data) =>
  instance.post(`${API_URL}/signup`, data);

// Universal login (detects role automatically)
export const login = (data) => instance.post(`${API_URL}/login`, data);

// Send two-factor verification code
export const sendTwoFactorCode = (data) =>
  instance.post(`${API_URL}/send-two-factor`, data);

// Verify two-factor code
export const verifyTwoFactorCode = async (data) => {
  try {
    console.log(
      "Making verify two-factor request to:",
      `${API_URL}/verify-two-factor`
    );
    console.log("Request data:", data);
    const response = await instance.post(`${API_URL}/verify-two-factor`, data);
    console.log("Verify two-factor response:", response);
    return response;
  } catch (error) {
    console.error("Verify two-factor error:", error);
    throw error;
  }
};

// Request password reset
export const forgotPassword = async (data) => {
  try {
    console.log(
      "Making forgot password request to:",
      `${API_URL}/forgot-password`
    );
    console.log("Request data:", data);
    const response = await instance.post(`${API_URL}/forgot-password`, data);
    console.log("Forgot password response:", response);
    return response;
  } catch (error) {
    console.error("Forgot password error:", error);
    throw error;
  }
};

// Reset password
export const resetPassword = (data) =>
  instance.post(`${API_URL}/reset-password`, data);
