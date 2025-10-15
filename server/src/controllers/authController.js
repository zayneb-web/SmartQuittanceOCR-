import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { sendTwoFactorCode } from "../services/emailService.js";

export const signupSuperAdminAbshore = async (req, res) => {
  try {
    const { fullName, email, password, phoneNumber, photo } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email déjà utilisé" });

    const user = new User({
      fullName,
      email,
      password: password,
      phoneNumber,
      role: "SUPER_ADMIN_ABSHORE",
      company: null,
      photo: photo || "",
    });

    await user.save();
    res.status(201).json({ message: "AdminAbshore créé avec succès", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const loginSuperAdminAbshore = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, role: "SUPER_ADMIN_ABSHORE" });
    if (!user)
      return res.status(404).json({ message: "Utilisateur non trouvé" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Mot de passe incorrect" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Retourner l'utilisateur sans le mot de passe
    const userWithoutPassword = await User.findById(user._id).select(
      "-password"
    );

    res.json({
      message: "Connexion réussie",
      user: userWithoutPassword,
      token,
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    console.log("LOGIN BODY:", req.body);
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: "Compte désactivé" });
    }

    console.log("DEBUG - Login password:", password);
    console.log("DEBUG - Stored hash:", user.password);
    const isMatch = await bcrypt.compare(password, user.password);
    console.log("DEBUG - Password match:", isMatch);
    if (!isMatch) {
      return res.status(400).json({ message: "Mot de passe incorrect" });
    }

    // If two-factor is enabled, send verification code
    if (user.twoFactorEnabled) {
      const twoFactorCode = Math.floor(
        100000 + Math.random() * 900000
      ).toString();
      user.twoFactorCode = twoFactorCode;
      user.twoFactorExpires = Date.now() + 300000; // 5 minutes
      await user.save();

      await transporter.sendMail({
        from: process.env.MAIL_FROM_ADDRESS,
        to: user.email,
        subject: "Code de vérification",
        html: `
          <p>Votre code de vérification est:</p>
          <h2>${twoFactorCode}</h2>
          <p>Ce code expirera dans 5 minutes.</p>
        `,
      });

      return res.json({
        message: "Code de vérification envoyé",
        requiresTwoFactor: true,
        email: user.email,
      });
    }

    // If two-factor is not enabled, proceed with normal login
    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Convert user to object and remove password (populate will be handled separately)
    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;

    res.json({
      message: "Connexion réussie",
      user: userWithoutPassword,
      token,
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const logout = async (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ message: "Déconnexion réussie" });
};

// Forgot Password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    console.log("Processing forgot password request for:", email);

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Aucun utilisateur trouvé avec cet email." });
    }

    // Generate reset token and verification code
    const resetToken = crypto.randomBytes(32).toString("hex");
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Update user using updateOne
    await User.updateOne(
      { email },
      {
        $set: {
          resetPasswordToken: resetToken,
          resetPasswordExpires: Date.now() + 3600000,
          twoFactorCode: verificationCode,
          twoFactorExpires: Date.now() + 300000,
        },
      }
    );

    // Send verification code
    const codeSent = await sendTwoFactorCode(email, verificationCode);
    if (!codeSent) {
      return res.status(500).json({ message: "Erreur lors de l'envoi du code de vérification" });
    }

    res.json({
      message: "Email de réinitialisation et code de vérification envoyés",
      requiresVerification: true,
    });
  } catch (err) {
    console.error("Error in forgotPassword:", err);
    res.status(500).json({ error: err.message });
  }
};

// Reset Password
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // On vérifie uniquement le token et son expiration
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Token invalide ou expiré" });
    }

    // Set new password (will be hashed by pre-save middleware)
    console.log("DEBUG - New password:", newPassword);
    user.password = newPassword; // Don't hash here, let the pre-save middleware do it
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    // On nettoie aussi les champs twoFactor au cas où
    user.twoFactorCode = undefined;
    user.twoFactorExpires = undefined;
    await user.save();
    console.log("DEBUG - Password saved to database");

    res.json({ message: "Mot de passe réinitialisé avec succès" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Send Two-Factor Authentication Code
export const sendTwoFactorVerificationCode = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Generate 6-digit code
    const twoFactorCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();
    user.twoFactorCode = twoFactorCode;
    user.twoFactorExpires = Date.now() + 300000; // 5 minutes
    await user.save();

    // Send email with code
    const codeSent = await sendTwoFactorCode(email, twoFactorCode);
    if (!codeSent) {
      return res
        .status(500)
        .json({ message: "Erreur lors de l'envoi du code de vérification" });
    }

    res.json({ message: "Code de vérification envoyé" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const verifyTwoFactorCode = async (req, res) => {
  try {
    const { email, code } = req.body;

    // Chercher l'utilisateur par email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    // Vérifier le code et sa date d'expiration
    if (!user.twoFactorCode || user.twoFactorCode !== code || user.twoFactorExpires < Date.now()) {
      return res.status(400).json({ message: "Code invalide ou expiré." });
    }

    // Supprimer le code après validation
    user.twoFactorCode = null;
    user.twoFactorExpires = null;
    await user.save();

    res.json({ message: "Code vérifié avec succès !" });
  } catch (err) {
    console.error("Error in verifyTwoFactorCode:", err);
    res.status(500).json({ error: err.message });
  }
};


