// Sample backend API endpoints for GeeTest captcha integration
// This file shows the expected API structure - you'll need to implement these on your backend

import axios from "./axiosInstance";

const API_URL = "/api/captcha";

export const captchaApi = {
  // Register captcha session with GeeTest
  register: async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/register`, {
        user_id: userData.user_id,
        client_type: userData.client_type || "web",
        ip_address: userData.ip_address || "127.0.0.1",
      });
      return response.data;
    } catch (error) {
      console.error("Captcha registration error:", error);
      throw error;
    }
  },

  // Verify captcha response
  verify: async (captchaData) => {
    try {
      const response = await axios.post(`${API_URL}/verify`, {
        lot_number: captchaData.lot_number,
        captcha_output: captchaData.captcha_output,
        pass_token: captchaData.pass_token,
        gen_time: captchaData.gen_time,
        captcha_id: captchaData.captcha_id,
      });
      return response.data;
    } catch (error) {
      console.error("Captcha verification error:", error);
      throw error;
    }
  },

  // Validate captcha for login
  validateForLogin: async (loginData, captchaData) => {
    try {
      const response = await axios.post(`${API_URL}/validate-login`, {
        email: loginData.email,
        password: loginData.password,
        captcha: captchaData,
      });
      return response.data;
    } catch (error) {
      console.error("Captcha login validation error:", error);
      throw error;
    }
  },
};

export default captchaApi;
