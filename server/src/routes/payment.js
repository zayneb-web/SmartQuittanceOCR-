import express from "express";
import {
  getAllPayments,
  createPayment,
  getPaymentById,
  updatePayment,
  deletePayment,
  updatePaymentStatus,
  getLicencePayments,
  LicenseServiceError,
} from "../services/licenseService.js";
import { verifyToken } from "../middleware/authentification.js";
import ac from "../config/accessControl.js";

const router = express.Router();

// Get all payments with permission filtering
router.get("/payments", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).readAny("payment").granted;
    } else if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER", "ADMIN_AGENCY"].includes(
        req.user.role
      )
    ) {
      hasPermission = ac.can(req.user.role).readOwn("payment").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const payments = await getAllPayments();

    // Filtrer les paiements selon le rôle
    let filteredPayments = payments;
    if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(req.user.role)
    ) {
      // Vérifier que l'utilisateur a une entreprise assignée
      if (!req.user.company) {
        return res.status(403).json({
          message: "Vous n'avez pas d'entreprise assignée",
        });
      }

      // Filtrer par entreprise de l'utilisateur
      filteredPayments = payments.filter((payment) => {
        const paymentCompanyId = payment.licence?.mongo_company_id?.toString();
        const userCompanyId = req.user.company?.toString();
        return paymentCompanyId === userCompanyId;
      });
    } else if (req.user.role === "ADMIN_AGENCY") {
      // Vérifier que l'utilisateur a une agence assignée
      if (!req.user.agency) {
        return res.status(403).json({
          message: "Vous n'avez pas d'agence assignée",
        });
      }

      // Filtrer par agence de l'utilisateur
      filteredPayments = payments.filter((payment) => {
        const paymentAgencyId = payment.licence?.mongo_agency_id?.toString();
        const userAgencyId = req.user.agency?.toString();
        return paymentAgencyId === userAgencyId;
      });
    }

    res.json(filteredPayments);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res
      .status(500)
      .json({ error: "Erreur lors de la récupération des paiements" });
  }
});

// Create payment (only admins can create payments)
router.post("/payments", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions - seuls les admins peuvent créer des paiements
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).createAny("payment").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({
        message:
          "Accès refusé - Seuls les administrateurs peuvent créer des paiements",
      });
    }

    const result = await createPayment(req.body);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res.status(500).json({ error: "Erreur lors de la création du paiement" });
  }
});

// Get payment by ID with permission check
router.get("/payments/:paymentId", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).readAny("payment").granted;
    } else if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER", "ADMIN_AGENCY"].includes(
        req.user.role
      )
    ) {
      hasPermission = ac.can(req.user.role).readOwn("payment").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const payment = await getPaymentById(req.params.paymentId);

    // Vérifier que l'utilisateur a accès à ce paiement spécifique
    if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(req.user.role)
    ) {
      if (payment.licence?.mongo_company_id !== req.user.company?.toString()) {
        return res.status(403).json({ message: "Accès refusé à ce paiement" });
      }
    } else if (req.user.role === "ADMIN_AGENCY") {
      if (payment.licence?.mongo_agency_id !== req.user.agency?.toString()) {
        return res.status(403).json({ message: "Accès refusé à ce paiement" });
      }
    }

    res.json(payment);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res
      .status(500)
      .json({ error: "Erreur lors de la récupération du paiement" });
  }
});

// Update payment (only admins can update payments)
router.put("/payments/:paymentId", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions - seuls les admins peuvent modifier des paiements
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).updateAny("payment").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({
        message:
          "Accès refusé - Seuls les administrateurs peuvent modifier des paiements",
      });
    }

    const result = await updatePayment(req.params.paymentId, req.body);
    res.json(result);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res
      .status(500)
      .json({ error: "Erreur lors de la mise à jour du paiement" });
  }
});

// Delete payment (only admins can delete payments)
router.delete("/payments/:paymentId", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions - seuls les admins peuvent supprimer des paiements
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).deleteAny("payment").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({
        message:
          "Accès refusé - Seuls les administrateurs peuvent supprimer des paiements",
      });
    }

    await deletePayment(req.params.paymentId);
    res.json({ message: "Paiement supprimé avec succès" });
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res
      .status(500)
      .json({ error: "Erreur lors de la suppression du paiement" });
  }
});

// Update payment status (only admins can update payment status)
router.put("/payments/:paymentId/status", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions - seuls les admins peuvent modifier le statut des paiements
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).updateAny("payment").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({
        message:
          "Accès refusé - Seuls les administrateurs peuvent modifier le statut des paiements",
      });
    }

    const result = await updatePaymentStatus(
      req.params.paymentId,
      req.body.status
    );
    res.json(result);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res
      .status(500)
      .json({ error: "Erreur lors de la mise à jour du statut du paiement" });
  }
});

// Get payments for a specific license with permission check
router.get("/payments/licence/:licenceId", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).readAny("payment").granted;
    } else if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER", "ADMIN_AGENCY"].includes(
        req.user.role
      )
    ) {
      hasPermission = ac.can(req.user.role).readOwn("payment").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const payments = await getLicencePayments(req.params.licenceId);

    // Filtrer les paiements selon le rôle
    let filteredPayments = payments;
    if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(req.user.role)
    ) {
      // Vérifier que l'utilisateur a une entreprise assignée
      if (!req.user.company) {
        return res.status(403).json({
          message: "Vous n'avez pas d'entreprise assignée",
        });
      }

      // Filtrer par entreprise de l'utilisateur
      filteredPayments = payments.filter((payment) => {
        const paymentCompanyId = payment.licence?.mongo_company_id?.toString();
        const userCompanyId = req.user.company?.toString();
        return paymentCompanyId === userCompanyId;
      });
    } else if (req.user.role === "ADMIN_AGENCY") {
      // Vérifier que l'utilisateur a une agence assignée
      if (!req.user.agency) {
        return res.status(403).json({
          message: "Vous n'avez pas d'agence assignée",
        });
      }

      // Filtrer par agence de l'utilisateur
      filteredPayments = payments.filter((payment) => {
        const paymentAgencyId = payment.licence?.mongo_agency_id?.toString();
        const userAgencyId = req.user.agency?.toString();
        return paymentAgencyId === userAgencyId;
      });
    }

    res.json(filteredPayments);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res.status(500).json({
      error: "Erreur lors de la récupération des paiements de la licence",
    });
  }
});

export default router;
