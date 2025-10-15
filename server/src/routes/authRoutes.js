import express from "express";
import {
  signupSuperAdminAbshore,
  loginSuperAdminAbshore,
  login,
  logout,
  forgotPassword,
  resetPassword,
  sendTwoFactorCode,
  verifyTwoFactorCode,
} from "../controllers/authController.js";

const router = express.Router();

// Existing routes
router.post("/signup-super-admin-abshore", signupSuperAdminAbshore);
router.post("/login-super-admin-abshore", loginSuperAdminAbshore);
router.post("/login", login);
router.post("/login", logout);

// New routes for password reset
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// New routes for two-factor authentication
router.post("/send-two-factor-code", sendTwoFactorCode);
router.post("/verify-two-factor-code", verifyTwoFactorCode);

export default router;
