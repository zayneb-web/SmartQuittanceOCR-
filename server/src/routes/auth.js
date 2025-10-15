import express from "express";
import {
  signupSuperAdminAbshore,
  loginSuperAdminAbshore,
  login,
  sendTwoFactorVerificationCode,
  verifyTwoFactorCode,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";
const router = express.Router();

// Route pour la création d'utilisateurs initiaux (Super Admin)
router.post("/signup", signupSuperAdminAbshore);

// Route de login pour Super Admin Abshore
router.post("/login/superadmin", loginSuperAdminAbshore);

// Route de login universelle (détecte automatiquement le rôle)
router.post("/login", login);

// Route pour l'envoi du code de vérification à deux facteurs
router.post("/send-two-factor", sendTwoFactorVerificationCode);

// Route pour la vérification du code à deux facteurs
router.post("/verify-two-factor", verifyTwoFactorCode);

// Route pour la demande de réinitialisation de mot de passe
router.post("/forgot-password", forgotPassword);

// Route pour la réinitialisation du mot de passe
router.post("/reset-password", resetPassword);



export default router;
