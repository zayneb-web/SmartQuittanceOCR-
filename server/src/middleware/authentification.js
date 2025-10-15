import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Token manquant" });

  try {
    console.log("🔐 Verifying token:", token.substring(0, 20) + "...");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("📋 Decoded token ID:", decoded.id);

    // Try to find user by ID (handle both ObjectId and string)
    let user = await User.findById(decoded.id);
    console.log("🔍 User.findById result:", user ? "Found" : "Not found");

    // If not found, try with string ID
    if (!user) {
      console.log("🔄 Trying User.findOne with string ID...");
      user = await User.findOne({ _id: decoded.id });
      console.log("🔍 User.findOne result:", user ? "Found" : "Not found");
    }

    // If still not found, try with email from token
    if (!user) {
      console.log("🔄 Trying User.findOne with email...");
      user = await User.findOne({ email: decoded.email });
      console.log(
        "🔍 User.findOne with email result:",
        user ? "Found" : "Not found"
      );
    }

    if (!user) {
      console.log("❌ User not found in database");
      return res.status(401).json({ message: "Utilisateur non trouvé" });
    }

    console.log("✅ User found:", user.email, "Role:", user.role);
    console.log("🔍 Full user object:", JSON.stringify(user, null, 2));
    req.user = user;
    next();
  } catch (err) {
    console.error("❌ Auth error:", err);
    res.status(401).json({ message: "Token invalide" });
  }
};

export const isSuperAdminAbshore = (req, res, next) => {
  if (req.user.role !== "SUPER_ADMIN_ABSHORE") {
    return res.status(403).json({ message: "Accès refusé" });
  }
  next();
};

export const isAdminAbshore = (req, res, next) => {
  if (req.user.role !== "ADMIN_ABSHORE") {
    return res.status(403).json({ message: "Accès refusé" });
  }
  next();
};

export const isResponsableCompany = (req, res, next) => {
  if (req.user.role !== "RESPONSABLE_COMPANY") {
    return res.status(403).json({ message: "Accès refusé" });
  }
  next();
};

export const isResponsableFinance = (req, res, next) => {
  if (req.user.role !== "RESPONSABLE_FINANCE") {
    return res.status(403).json({ message: "Accès refusé" });
  }
  next();
};

export const isAdminAgence = (req, res, next) => {
  if (req.user.role !== "ADMIN_AGENCE") {
    return res.status(403).json({ message: "Accès refusé" });
  }
  next();
};
