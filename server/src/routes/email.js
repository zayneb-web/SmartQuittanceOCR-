import express from "express";
import {
  sendEmail,
  receiveEmail,
  getEmailsByFolder,
  getUnreadEmails,
  markAsRead,
  moveToFolder,
  replyToEmail,
  forwardEmail,
  searchEmails,
  getEmailById,
  deleteEmail,
  getEmailStats,
  getEmailsByUser,
} from "../controllers/emailController.js";
import { verifyToken } from "../middleware/authentification.js";

const router = express.Router();

// Appliquer l'authentification à toutes les routes
router.use(verifyToken);

// Routes pour l'envoi et la réception d'emails
router.post("/send", sendEmail);
router.post("/receive", receiveEmail);

// Routes pour récupérer les emails
router.get("/folder/:folder", getEmailsByFolder);
router.get("/unread", getUnreadEmails);
router.get("/stats", getEmailStats);
router.get("/user/:userId", getEmailsByUser);

// Routes pour la gestion des emails
router.get("/:emailId", getEmailById);
router.patch("/:emailId/read", markAsRead);
router.patch("/:emailId/move", moveToFolder);
router.post("/:emailId/reply", replyToEmail);
router.post("/:emailId/forward", forwardEmail);
router.delete("/:emailId", deleteEmail);

// Route pour la recherche
router.get("/search/:folder?", searchEmails);

export default router;
