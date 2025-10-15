import express from "express";
import {
  createLicense,
  getLicenseByCompanyId,
  checkLicenseStatus,
  getAllLicenses,
  deleteLicense,
  getLicenseById,
  getLicenseStatus,
  getAllLicenseRequests,
  createLicenseRequest,
  updateLicenseRequest,
  deleteLicenseRequest,
  LicenseServiceError,
} from "../services/licenseService.js";
import Company from "../models/Company.js";
import { verifyToken } from "../middleware/authentification.js";
import ac from "../config/accessControl.js";

const router = express.Router();

// Licence Requests Routes
router.get("/licence-requests", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).readAny("licence-request").granted;
    } else if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER", "ADMIN_AGENCY"].includes(
        req.user.role
      )
    ) {
      hasPermission = ac.can(req.user.role).readOwn("licence-request").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const requests = await getAllLicenseRequests();

    // Filtrer les demandes selon le rôle
    let filteredRequests = requests;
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
      filteredRequests = requests.filter((request) => {
        const requestCompanyId = request.mongo_company_id?.toString();
        const userCompanyId = req.user.company?.toString();
        return requestCompanyId === userCompanyId;
      });
    } else if (req.user.role === "ADMIN_AGENCY") {
      // Filtrer par agence de l'utilisateur
      filteredRequests = requests.filter(
        (request) => request.mongo_agency_id === req.user.agency?.toString()
      );
    }

    res.json(filteredRequests);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res.status(500).json({
      error: "Erreur lors de la récupération des demandes de licence",
    });
  }
});

router.post("/licence-requests", verifyToken, async (req, res) => {
  console.log("=== EXPRESS ROUTE CALLED ===");
  console.log("POST /licence-requests received");
  console.log("User:", req.user);
  console.log("Request body:", req.body);

  try {
    // Vérifier les permissions
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac
        .can(req.user.role)
        .createAny("licence-request").granted;
    } else if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(req.user.role)
    ) {
      hasPermission = ac
        .can(req.user.role)
        .createOwn("licence-request").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    // Ajouter l'ID de l'entreprise de l'utilisateur si c'est un manager
    if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(req.user.role)
    ) {
      req.body.mongo_company_id = req.user.company;
      console.log("=== EXPRESS BACKEND DEBUG ===");
      console.log("User role:", req.user.role);
      console.log("User company:", req.user.company);
      console.log("Setting mongo_company_id:", req.body.mongo_company_id);
      console.log("Full request body:", req.body);
    }

    const result = await createLicenseRequest(req.body);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res
      .status(500)
      .json({ error: "Erreur lors de la création de la demande de licence" });
  }
});

// Licence Routes
router.post("/licences", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions - admins et company managers peuvent créer des licences
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).createAny("licence").granted;
    } else if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(req.user.role)
    ) {
      hasPermission = ac.can(req.user.role).createOwn("licence").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({
        message:
          "Accès refusé - Vous n'avez pas les permissions pour créer des licences",
      });
    }

    // Get the license request to find the mongo_company_id
    if (req.body.licence_request_id) {
      try {
        const licenseRequests = await getAllLicenseRequests();
        const licenseRequest = licenseRequests.find(
          (req) => req.id == req.body.licence_request_id
        );

        if (licenseRequest && licenseRequest.mongo_company_id) {
          req.body.mongo_company_id = licenseRequest.mongo_company_id;
          console.log("=== LICENSE CREATION DEBUG ===");
          console.log("Found license request:", licenseRequest.id);
          console.log(
            "Setting mongo_company_id:",
            licenseRequest.mongo_company_id
          );
        } else {
          console.log("=== LICENSE CREATION WARNING ===");
          console.log(
            "License request not found or no mongo_company_id:",
            req.body.licence_request_id
          );
        }
      } catch (error) {
        console.error("Error fetching license request:", error);
      }
    }

    const result = await createLicense(req.body);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res.status(500).json({ error: "Erreur lors de la création de la licence" });
  }
});

router.get("/licences", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).readAny("licence").granted;
    } else if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER", "ADMIN_AGENCY"].includes(
        req.user.role
      )
    ) {
      hasPermission = ac.can(req.user.role).readOwn("licence").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const licenses = await getAllLicenses();

    // Filtrer les licences selon le rôle
    let filteredLicenses = licenses;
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
      filteredLicenses = licenses.filter((license) => {
        const licenseCompanyId = license.mongo_company_id?.toString();
        const userCompanyId = req.user.company?.toString();
        return licenseCompanyId === userCompanyId;
      });
    } else if (req.user.role === "ADMIN_AGENCY") {
      // Filtrer par agence de l'utilisateur
      filteredLicenses = licenses.filter(
        (license) => license.mongo_agency_id === req.user.agency?.toString()
      );
    }

    res.json(filteredLicenses);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res
      .status(500)
      .json({ error: "Erreur lors de la récupération des licences" });
  }
});

router.get("/licences/:licenceId", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).readAny("licence").granted;
    } else if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER", "ADMIN_AGENCY"].includes(
        req.user.role
      )
    ) {
      hasPermission = ac.can(req.user.role).readOwn("licence").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const license = await getLicenseById(req.params.licenceId);

    // Vérifier que l'utilisateur a accès à cette licence spécifique
    if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(req.user.role)
    ) {
      if (license.mongo_company_id !== req.user.company?.toString()) {
        return res
          .status(403)
          .json({ message: "Accès refusé à cette licence" });
      }
    } else if (req.user.role === "ADMIN_AGENCY") {
      if (license.mongo_agency_id !== req.user.agency?.toString()) {
        return res
          .status(403)
          .json({ message: "Accès refusé à cette licence" });
      }
    }

    res.json(license);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res
      .status(500)
      .json({ error: "Erreur lors de la récupération de la licence" });
  }
});

router.get("/licences/company/:companyId", async (req, res) => {
  try {
    const license = await getLicenseByCompanyId(req.params.companyId);
    res.json(license);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res
      .status(500)
      .json({ error: "Erreur lors de la récupération de la licence" });
  }
});

router.get("/licences/check/:companyId", async (req, res) => {
  try {
    const status = await checkLicenseStatus(req.params.companyId);
    res.json(status);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res.status(500).json({
      error: "Erreur lors de la vérification du statut de la licence",
    });
  }
});

router.get("/licences/:licenceId/status", async (req, res) => {
  try {
    const status = await getLicenseStatus(req.params.licenceId);
    res.json(status);
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res.status(500).json({
      error: "Erreur lors de la récupération du statut de la licence",
    });
  }
});

router.delete("/licences/:licenceId", verifyToken, async (req, res) => {
  try {
    // Vérifier les permissions - seuls les admins peuvent supprimer des licences
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).deleteAny("licence").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({
        message:
          "Accès refusé - Seuls les administrateurs peuvent supprimer des licences",
      });
    }

    await deleteLicense(req.params.licenceId);
    res.json({ message: "Licence supprimée avec succès" });
  } catch (err) {
    if (err instanceof LicenseServiceError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res
      .status(500)
      .json({ error: "Erreur lors de la suppression de la licence" });
  }
});

export default router;
