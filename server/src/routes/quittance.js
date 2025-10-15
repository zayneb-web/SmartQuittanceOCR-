import express from "express";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";
import Quittance from "../models/Quittance.js";
import Company from "../models/Company.js";
import { verifyToken } from "../middleware/authentification.js";
import { getAllQuittances } from "../controllers/management.js";

const router = express.Router();

const OCR_API_URL = "http://localhost:8001/batch_extract_optimized/";

router.get("/test", (req, res) => {
  console.log("GET /api/quittances/test - Route hit!");
  res.json({
    message: "Quittance routes are working!",
    timestamp: new Date().toISOString(),
  });
});

router.get("/debug", (req, res) => {
  console.log("GET /api/quittances/debug - Route hit!");
  res.json({
    message: "Quittance debug route working!",
    routes: [
      "/",
      "/test",
      "/debug",
      "/:id",
      "/upload",
      "/batch-upload",
      "/check-duplicate",
      "/admin/all",
      "/admin/test",
      "/admin/db-test",
    ],
    timestamp: new Date().toISOString(),
  });
});

// Simple database test without authentication
router.get("/db-check", async (req, res) => {
  try {
    const totalQuittances = await Quittance.countDocuments();
    const sampleQuittances = await Quittance.find()
      .limit(5)
      .select("_id code_quittance status userId");

    res.json({
      success: true,
      message: "Database check successful",
      totalQuittances,
      sampleQuittances,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database check error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Test endpoint to check authentication
router.get("/admin/test", verifyToken, (req, res) => {
  console.log("🔍 Test endpoint - req.user:", req.user);
  console.log("🔍 Test endpoint - req.user.role:", req.user?.role);
  res.json({
    success: true,
    message: "Authentication test successful",
    user: req.user,
    role: req.user?.role,
  });
});

// Test endpoint to check database
router.get("/admin/db-test", verifyToken, async (req, res) => {
  try {
    const totalQuittances = await Quittance.countDocuments();
    const sampleQuittances = await Quittance.find()
      .limit(5)
      .select("_id code_quittance status userId");

    res.json({
      success: true,
      message: "Database test successful",
      totalQuittances,
      sampleQuittances,
      user: req.user,
      role: req.user?.role,
    });
  } catch (error) {
    console.error("Database test error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Get all quittances (for SUPER_ADMIN_ABSHORE and ADMIN_ABSHORE only)
router.get("/admin/all", verifyToken, getAllQuittances);

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
});

// Batch upload quittances
router.post(
  "/batch-upload",
  verifyToken,
  upload.array("files", 20),
  async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const { company_name } = req.body;
      if (!company_name) {
        return res.status(400).json({ error: "Company name is required" });
      }

      // Validate that the company exists by name
      const company = await Company.findOne({ nom: company_name });
      if (!company) {
        return res.status(400).json({ error: "Company not found" });
      }

      console.log(
        `Starting batch processing for ${req.files.length} files with company: ${company_name}`
      );

      // Create FormData for OCR API
      const formData = new FormData();

      req.files.forEach((file) => {
        formData.append("files", file.buffer, {
          filename: file.originalname,
          contentType: file.mimetype,
        });
      });

      formData.append("company_name", company_name);

      // Call OCR API for batch processing
      const ocrResponse = await axios.post(OCR_API_URL, formData, {
        headers: {
          ...formData.getHeaders(),
        },
        timeout: 300000, // 5 minutes timeout for batch processing
      });

      const ocrResults = ocrResponse.data;
      console.log(
        `OCR batch processing completed. Success: ${ocrResults.successful_files}, Failed: ${ocrResults.failed_files}`
      );
      console.log("OCR Results:", JSON.stringify(ocrResults, null, 2));

      if (ocrResults.status !== "success") {
        return res.status(500).json({
          error: "OCR batch processing failed",
          details: ocrResults.message,
        });
      }

      // Process results and save to database
      const savedQuittances = [];
      const failedQuittances = [];

      for (const result of ocrResults.results) {
        try {
          console.log(`Processing result for ${result.filename}:`, {
            status: result.status,
            hasError: !!result.extracted_data?.error,
            extractedDataKeys: result.extracted_data
              ? Object.keys(result.extracted_data)
              : [],
          });

          // Check if the result has an error in extracted_data
          if (result.extracted_data?.error) {
            console.log(
              `Error in ${result.filename}:`,
              result.extracted_data.error
            );
            failedQuittances.push({
              filename: result.filename,
              error: result.extracted_data.error,
            });
            continue;
          }

          if (result.status === "success") {
            const timestamp = Date.now();

            // Validate that we have some extracted data
            if (
              !result.extracted_data ||
              Object.keys(result.extracted_data).length === 0
            ) {
              console.log(`No extracted data for ${result.filename}`);
              failedQuittances.push({
                filename: result.filename,
                error: "No data extracted from image",
              });
              continue;
            }

            // Handle beneficiaire field - can be string or object
            let beneficiaire = "";
            if (result.extracted_data?.assure) {
              if (typeof result.extracted_data.assure === "object") {
                // Extract name from object
                beneficiaire =
                  result.extracted_data.assure["nom et prenom"] ||
                  result.extracted_data.assure.nom_et_prenom ||
                  result.extracted_data.assure.nom ||
                  JSON.stringify(result.extracted_data.assure);
              } else {
                beneficiaire = result.extracted_data.assure;
              }
            }

            // Log extracted data for debugging
            console.log(`Extracted data for ${result.filename}:`, {
              numero_quittance:
                result.extracted_data?.["numero quittance"] ||
                result.extracted_data?.numero_quittance,
              num_contrat: result.extracted_data?.num_contrat,
              beneficiaire: beneficiaire,
              prime_totale:
                result.extracted_data?.prime_totale ||
                result.extracted_data?.total ||
                result.extracted_data?.prime,
              periode_assurance: result.extracted_data?.["Periode d'assurance"],
            });

            // Validate contract number - skip if it's invalid
            if (
              result.extracted_data?.num_contrat === "QUITTANCE DE PRIME" ||
              !result.extracted_data?.num_contrat ||
              result.extracted_data?.num_contrat === ""
            ) {
              console.log(
                `Invalid contract number for ${result.filename}: ${result.extracted_data?.num_contrat}`
              );
              failedQuittances.push({
                filename: result.filename,
                error: "Invalid contract number extracted",
                num_contrat: result.extracted_data?.num_contrat,
              });
              continue;
            }

            // Create quittance record
            console.log("🔍 Creating quittance with company:", {
              companyName: company_name,
              companyId: company._id,
              companyObject: company,
            });

            const quittance = new Quittance({
              userId: req.user.id,
              companyId: company._id,
              imageUrl: result.cloudinary_url,
              cloudinaryPublicId: result.cloudinary_public_id,
              status: "processed",
              code_quittance:
                result.extracted_data?.["numero quittance"] ||
                result.extracted_data?.numero_quittance ||
                `temp_${timestamp}`,
              numero_contrat: result.extracted_data?.num_contrat || "",
              beneficiaire: beneficiaire,
              agence: result.extracted_data?.agence || "",
              assurance: result.extracted_data?.assurance || "",
              souscripteur: result.extracted_data?.souscripteur || "",
              devise: "dinar",
              prime_totale: (() => {
                // Handle different formats for prime_totale
                const primeTotalStr =
                  result.extracted_data?.prime_totale ||
                  result.extracted_data?.total ||
                  result.extracted_data?.prime ||
                  "0";
                const primeTotalClean = primeTotalStr
                  .replace(/[^\d.,]/g, "")
                  .replace(",", ".");
                return parseFloat(primeTotalClean) || 0;
              })(),
              periode_assurance_debut:
                result.extracted_data?.["Periode d'assurance"]?.date_debut ||
                "",
              periode_assurance_fin:
                result.extracted_data?.["Periode d'assurance"]?.date_fin || "",
              extractedData: result.extracted_data,
              formatUsed: result.format_used,
            });

            // Check for duplicates using contract number as primary key
            if (
              quittance.numero_contrat &&
              quittance.numero_contrat !== "" &&
              quittance.numero_contrat !== "QUITTANCE DE PRIME" // Skip invalid contract numbers
            ) {
              const existingQuittance = await Quittance.findOne({
                userId: req.user.id,
                numero_contrat: quittance.numero_contrat,
              });

              if (existingQuittance) {
                failedQuittances.push({
                  filename: result.filename,
                  error: "Duplicate contract number",
                  numero_contrat: quittance.numero_contrat,
                });
                continue;
              }
            }

            await quittance.save();
            savedQuittances.push({
              id: quittance._id,
              filename: result.filename,
              code_quittance: quittance.code_quittance,
              numero_contrat: quittance.numero_contrat,
              beneficiaire: quittance.beneficiaire,
              prime_totale: quittance.prime_totale,
              periode_assurance:
                quittance.extractedData?.periode_assurance || null,
              status: "processed",
            });
          } else {
            failedQuittances.push({
              filename: result.filename,
              error: result.error || "Processing failed",
            });
          }
        } catch (error) {
          console.error(`Error processing ${result.filename}:`, error);
          failedQuittances.push({
            filename: result.filename,
            error: error.message,
          });
        }
      }

      res.json({
        success: true,
        message: `Batch processing completed. ${savedQuittances.length} successful, ${failedQuittances.length} failed.`,
        totalFiles: ocrResults.total_files,
        successfulFiles: savedQuittances.length,
        failedFiles: failedQuittances.length,
        savedQuittances: savedQuittances,
        failedQuittances: failedQuittances,
        formatUsed: ocrResults.format_used,
      });
    } catch (error) {
      console.error("Batch upload error:", error);

      if (error.code === "ECONNREFUSED") {
        return res.status(503).json({
          error: "OCR service unavailable",
          details: "The OCR processing service is not running",
        });
      }

      res.status(500).json({
        error: "Batch upload failed",
        details: error.message,
      });
    }
  }
);

// Upload quittance with proper field mapping
router.post("/upload", verifyToken, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { companyName } = req.body;
    if (!companyName) {
      return res.status(400).json({ error: "Company name is required" });
    }

    // Validate that the company exists by name
    const company = await Company.findOne({ nom: companyName });
    if (!company) {
      return res.status(400).json({ error: "Company not found" });
    }

    // Create initial quittance record with temporary code
    const timestamp = Date.now();
    const quittance = new Quittance({
      userId: req.user.id,
      companyId: company._id,
      imageUrl: "",
      cloudinaryPublicId: "",
      status: "processing",
      code_quittance: `temp_${timestamp}`,
      numero_contrat: "",
      beneficiaire: "",
      agence: "",
      assurance: "",
      souscripteur: "",
      devise: "dinar",
      prime_totale: 0,
    });

    await quittance.save();

    try {
      // Send image to OCR API with company name
      const formData = new FormData();
      formData.append("file", req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
      });
      formData.append("company_name", companyName);

      console.log(
        `Sending quittance for company: ${companyName} - Automatic format detection enabled`
      );

      const response = await axios.post(OCR_API_URL, formData, {
        headers: {
          ...formData.getHeaders(),
        },
        timeout: 60000,
      });

      const {
        cloudinary_url,
        cloudinary_public_id,
        extracted_data,
        format_used,
      } = response.data;

      console.log(`OCR processing completed. Format used: ${format_used}`);
      console.log("Extracted data:", JSON.stringify(extracted_data, null, 2));

      // Map extracted data to our schema
      quittance.imageUrl = cloudinary_url;
      quittance.cloudinaryPublicId = cloudinary_public_id;

      // Handle different formats with proper field mapping
      if (format_used === "hp0012_custom") {
        // HP0012 custom format - map all fields correctly
        quittance.code_quittance =
          extracted_data["numero quittance"] ||
          extracted_data.numero_quittance ||
          `temp_${timestamp}`;
        quittance.numero_contrat = extracted_data.num_contrat || "";
        // Handle assure field - can be string or object
        const assureName =
          typeof extracted_data.assure === "object"
            ? extracted_data.assure?.nom_et_prenom
            : extracted_data.assure;
        quittance.beneficiaire = assureName || "";
        quittance.agence = extracted_data.agence || "";
        quittance.assurance = extracted_data.assurance || "";
        quittance.souscripteur = extracted_data.souscripteur || "";
        quittance.devise = "dinar";
        quittance.periode_assurance_debut =
          extracted_data["Periode d'assurance"]?.date_debut || "";
        quittance.periode_assurance_fin =
          extracted_data["Periode d'assurance"]?.date_fin || "";

        // Parse prime_totale correctly (remove "DT" and convert to number)
        const primeTotalStr = extracted_data.prime_totale || "0";
        const primeTotalClean = primeTotalStr
          .replace(/[^\d.,]/g, "")
          .replace(",", ".");
        quittance.prime_totale = parseFloat(primeTotalClean) || 0;

        // Store ALL extracted data for reference
        quittance.extractedData = {
          // Core fields
          assurance: extracted_data.assurance || "",
          numero_quittance:
            extracted_data["numero quittance"] ||
            extracted_data.numero_quittance ||
            "",
          agence: extracted_data.agence || "",
          souscripteur: extracted_data.souscripteur || "",
          adresse: extracted_data.adresse || "",
          ville: extracted_data.ville || "",
          code_postal: extracted_data.code_postal || "",
          assure: extracted_data.assure || "", // Can be string or object
          num_contrat: extracted_data.num_contrat || "",
          fractionnement: extracted_data.fractionnement || "",
          numero_aliment: extracted_data.numero_aliment || "",

          // Period
          periode_assurance: {
            date_debut:
              extracted_data["Periode d'assurance"]?.date_debut ||
              extracted_data.periode_assurance?.date_debut ||
              "",
            date_fin:
              extracted_data["Periode d'assurance"]?.date_fin ||
              extracted_data.periode_assurance?.date_fin ||
              "",
          },

          // Financial fields
          prime_base: extracted_data.prime_base || "",
          prime_annexe: extracted_data.prime_annexe || "",
          frais: extracted_data.frais || "",
          taxe_base: extracted_data.taxe_base || "",
          taxes_annexes: extracted_data.taxes_annexes || "",
          fpcsr: extracted_data.fpcsr || "",
          fpac: extracted_data.fpac || "",
          fga: extracted_data.fga || "",
          prime_totale: extracted_data.prime_totale || "",

          // Vehicle fields
          categorie_risque: extracted_data.categorie_risque || "",
          immatriculation: extracted_data.immatriculation || "",
          marque: extracted_data.marque || "",
          type_vehicule: extracted_data.type_vehicule || "",
          date_emission: extracted_data.date_emission || "",

          // Metadata
          format_used: format_used,
          source_file: extracted_data.source_file || "",
        };
      } else if (format_used === "carte_assurances") {
        // CARTE ASSURANCES format mapping
        quittance.code_quittance =
          extracted_data["numero quittance"] ||
          extracted_data.numero_quittance ||
          `temp_${timestamp}`;
        quittance.numero_contrat = extracted_data.num_contrat || "";
        quittance.beneficiaire = extracted_data.assure || "";
        quittance.agence = extracted_data.agence || "";
        quittance.assurance = extracted_data.assurance || "";
        quittance.souscripteur = extracted_data.souscripteur || "";
        quittance.devise = "dinar";
        quittance.periode_assurance_debut =
          extracted_data["Periode d'assurance"]?.date_debut || "";
        quittance.periode_assurance_fin =
          extracted_data["Periode d'assurance"]?.date_fin || "";

        const primeTotalStr = extracted_data.prime_totale || "0";
        const primeTotalClean = primeTotalStr
          .replace(/[^\d.,]/g, "")
          .replace(",", ".");
        quittance.prime_totale = parseFloat(primeTotalClean) || 0;

        quittance.extractedData = {
          ...extracted_data,
          format_used: format_used,
        };
      } else {
        // Default format_1 mapping
        quittance.code_quittance =
          extracted_data["numero quittance"] ||
          extracted_data.code ||
          `temp_${timestamp}`;
        quittance.numero_contrat = extracted_data.num_contrat || "";
        quittance.beneficiaire = extracted_data.assure?.["nom et prenom"] || "";
        quittance.agence = extracted_data.agence || "";
        quittance.assurance = extracted_data.assurance || "";
        quittance.souscripteur = extracted_data.souscripteur || "";
        quittance.devise = extracted_data.devise || "dinar";
        quittance.periode_assurance_debut =
          extracted_data["Periode d'assurance"]?.date_debut || "";
        quittance.periode_assurance_fin =
          extracted_data["Periode d'assurance"]?.date_fin || "";

        // Parse prime_totale from total or prime field
        const primeTotalStr =
          extracted_data.total || extracted_data.prime || "0";
        const primeTotalClean = primeTotalStr
          .replace(/[^\d.,]/g, "")
          .replace(",", ".");
        quittance.prime_totale = parseFloat(primeTotalClean) || 0;

        quittance.extractedData = {
          num_contrat: extracted_data.num_contrat || "",
          periode_assurance: {
            date_debut: extracted_data["Periode d'assurance"]?.date_debut || "",
            date_fin: extracted_data["Periode d'assurance"]?.date_fin || "",
          },
          numero_quittance: extracted_data["numero quittance"] || "",
          risque: extracted_data.risque || "",
          prime: extracted_data.prime || "",
          code: extracted_data.code || "",
          cout_contrat: extracted_data["COUT DE CONTRAT"] || "",
          assure: {
            nom_et_prenom: extracted_data.assure?.["nom et prenom"] || "",
            adresse: extracted_data.assure?.adresse || "",
            code_postal: extracted_data.assure?.["code postal"] || "",
          },
          per: extracted_data.PER || "",
          taxe: {
            taxe: extracted_data.taxe?.taxe || "",
            fg: extracted_data.taxe?.fg || "",
          },
          somme_a_payer: extracted_data["somme a payer"] || "",
          total: extracted_data.total || "",
          format_used: format_used,
        };
      }

      // Check if a quittance with the same code already exists for this user
      if (
        quittance.code_quittance &&
        quittance.code_quittance !== `temp_${timestamp}`
      ) {
        const existingQuittance = await Quittance.findOne({
          userId: req.user.id,
          code_quittance: quittance.code_quittance,
          _id: { $ne: quittance._id }, // Exclude current quittance
        });

        if (existingQuittance) {
          // Delete the current quittance since it's a duplicate
          await Quittance.findByIdAndDelete(quittance._id);

          return res.status(409).json({
            error: "A quittance with this code already exists",
            success: false,
            existingQuittanceId: existingQuittance._id,
            code_quittance: quittance.code_quittance,
          });
        }
      }

      quittance.status = "completed";
      await quittance.save();

      // Return response with all extracted data
      res.json({
        success: true,
        quittance: {
          id: quittance._id,
          companyId: quittance.companyId,
          company: company,
          code_quittance: quittance.code_quittance,
          numero_contrat: quittance.numero_contrat,
          beneficiaire: quittance.beneficiaire,
          agence: quittance.agence,
          assurance: quittance.assurance,
          souscripteur: quittance.souscripteur,
          devise: quittance.devise,
          prime_totale: quittance.prime_totale,
          nature: quittance.nature,
          imageUrl: quittance.imageUrl,
          uploadedAt: quittance.uploadedAt,
          status: quittance.status,
          periode_assurance: quittance.extractedData?.periode_assurance || null,
        },
        extractedData: quittance.extractedData, // Return ALL extracted data
        formatUsed: format_used,
        message: `Quittance processed successfully using ${format_used} format`,
      });
    } catch (ocrError) {
      // Update quittance with error status
      quittance.status = "failed";
      quittance.errorMessage = ocrError.message || "OCR processing failed";
      await quittance.save();

      console.error("OCR processing failed:", ocrError);
      res.status(500).json({
        error: "Failed to process quittance",
        quittanceId: quittance._id,
        details: ocrError.message,
      });
    }
  } catch (error) {
    console.error("Upload error:", error);

    // Handle duplicate key error specifically
    if (error.code === 11000) {
      return res.status(409).json({
        error: "A quittance with this code already exists for your account",
        success: false,
        details: "Duplicate quittance code detected",
        code_quittance: error.keyValue?.code_quittance || "unknown",
      });
    }

    res.status(500).json({
      error: "Failed to upload quittance",
      success: false,
      details: error.message,
    });
  }
});

// Validate quittance endpoint
router.put("/:id/validate", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { extractedData } = req.body;

    // Find the quittance and ensure it belongs to the user
    const quittance = await Quittance.findOne({
      _id: id,
      userId: req.user.id,
    });

    if (!quittance) {
      return res.status(404).json({
        error: "Quittance not found",
        success: false,
      });
    }

    // Update the quittance with validated status and extracted data
    quittance.status = "validated";
    if (extractedData) {
      quittance.extractedData = extractedData;
    }

    await quittance.save();

    res.json({
      success: true,
      message: "Quittance validated successfully",
      quittance: {
        id: quittance._id,
        code_quittance: quittance.code_quittance,
        status: quittance.status,
        extractedData: quittance.extractedData,
        updatedAt: quittance.updatedAt,
      },
    });
  } catch (error) {
    console.error("Validation error:", error);
    res.status(500).json({
      error: "Failed to validate quittance",
      success: false,
      details: error.message,
    });
  }
});

// Get user's quittances (paginated list)
router.get("/", verifyToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = { userId: req.user.id };

    // Add status filter
    if (req.query.status && req.query.status !== "") {
      filter.status = req.query.status;
    }

    // Add company filter
    if (req.query.compagnie && req.query.compagnie !== "") {
      filter.companyId = req.query.compagnie;
    }

    // Add other filters
    if (req.query.nature && req.query.nature !== "") {
      filter.nature = { $regex: req.query.nature, $options: "i" };
    }

    if (req.query.souscripteur && req.query.souscripteur !== "") {
      filter.souscripteur = { $regex: req.query.souscripteur, $options: "i" };
    }

    if (req.query.devise && req.query.devise !== "") {
      filter.devise = { $regex: req.query.devise, $options: "i" };
    }

    if (req.query.numero_quittance && req.query.numero_quittance !== "") {
      filter.code_quittance = {
        $regex: req.query.numero_quittance,
        $options: "i",
      };
    }

    if (req.query.numero_contrat && req.query.numero_contrat !== "") {
      filter.numero_contrat = {
        $regex: req.query.numero_contrat,
        $options: "i",
      };
    }

    if (req.query.beneficiaire && req.query.beneficiaire !== "") {
      filter.beneficiaire = { $regex: req.query.beneficiaire, $options: "i" };
    }

    // Get total count
    const totalItems = await Quittance.countDocuments(filter);
    const totalPages = Math.ceil(totalItems / limit);

    // Get quittances with pagination and populate company (same as management.js)
    const quittances = await Quittance.find(filter)
      .populate("companyId", "nom name")
      .populate("userId", "fullName email")
      .sort({ uploadedAt: -1 })
      .skip(skip)
      .limit(limit);

    console.log("🔍 Quittances found:", quittances.length);
    console.log(
      "🔍 Sample quittance after populate:",
      quittances[0]
        ? {
            id: quittances[0]._id,
            companyId: quittances[0].companyId,
            companyIdType: typeof quittances[0].companyId,
            companyId_populated:
              quittances[0].companyId &&
              typeof quittances[0].companyId === "object"
                ? {
                    _id: quittances[0].companyId._id,
                    nom: quittances[0].companyId.nom,
                  }
                : "NOT POPULATED - companyId is: " + quittances[0].companyId,
          }
        : "No quittances found"
    );

    // Fix quittances with missing companyId
    for (const quittance of quittances) {
      if (!quittance.companyId) {
        console.log(`🔧 Fixing quittance ${quittance._id} - missing companyId`);

        // Find the company that should be assigned (Maghrebia based on the user's data)
        const maghrebiaCompany = await Company.findOne({ nom: "Maghrebia" });
        if (maghrebiaCompany) {
          console.log(
            `🔧 Assigning company ${maghrebiaCompany.nom} (${maghrebiaCompany._id}) to quittance ${quittance._id}`
          );

          // Update the quittance in database
          await Quittance.findByIdAndUpdate(quittance._id, {
            companyId: maghrebiaCompany._id,
          });

          // Update the quittance object for this response
          quittance.companyId = maghrebiaCompany;
          console.log(
            `✅ Quittance ${quittance._id} updated with company ${maghrebiaCompany.nom}`
          );
        } else {
          console.log(
            `❌ Could not find Maghrebia company to assign to quittance ${quittance._id}`
          );
        }
      }
    }

    // Format response (same as management.js)
    const quittancesWithCompanies = quittances.map((quittance) => {
      // Check if companyId is populated
      const isCompanyPopulated =
        quittance.companyId &&
        typeof quittance.companyId === "object" &&
        quittance.companyId._id;

      return {
        ...quittance.toObject(),
        company: isCompanyPopulated
          ? {
              _id: quittance.companyId._id,
              nom: quittance.companyId.nom,
              name: quittance.companyId.nom, // Add alias for compatibility
            }
          : null,
      };
    });

    // Format response
    const formattedQuittances = quittancesWithCompanies.map((quittance) => ({
      _id: quittance._id,
      code_quittance: quittance.code_quittance,
      numero_contrat: quittance.numero_contrat,
      beneficiaire: quittance.beneficiaire,
      agence: quittance.agence,
      assurance: quittance.assurance,
      souscripteur: quittance.souscripteur,
      devise: quittance.devise,
      prime_totale: quittance.prime_totale,
      nature: quittance.nature,
      status: quittance.status,
      imageUrl: quittance.imageUrl,
      uploadedAt: quittance.uploadedAt,
      companyId: quittance.companyId
        ? {
            _id: quittance.companyId._id,
            nom: quittance.companyId.nom,
          }
        : null,
      company: quittance.company, // Use the populated company data directly
      extractedData: quittance.extractedData,
      periode_assurance: quittance.extractedData?.periode_assurance || null,
      periode_assurance_debut: quittance.periode_assurance_debut || "",
      periode_assurance_fin: quittance.periode_assurance_fin || "",
    }));

    res.json({
      success: true,
      quittances: formattedQuittances,
      pagination: {
        currentPage: page,
        totalPages: totalPages,
        totalItems: totalItems,
        itemsPerPage: limit,
      },
    });
  } catch (error) {
    console.error("Error fetching quittances:", error);
    res.status(500).json({
      error: "Failed to fetch quittances",
      success: false,
      details: error.message,
    });
  }
});

// Get specific quittance by ID
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Find the quittance and ensure it belongs to the user
    const quittance = await Quittance.findOne({
      _id: id,
      userId: req.user.id,
    }).populate("companyId", "nom");

    if (!quittance) {
      return res.status(404).json({
        error: "Quittance not found",
        success: false,
      });
    }

    // Fix quittance with missing companyId (same as list route)
    if (!quittance.companyId) {
      console.log(
        `🔧 Fixing quittance detail ${quittance._id} - missing companyId`
      );

      // Find the company that should be assigned (Maghrebia based on the user's data)
      const maghrebiaCompany = await Company.findOne({ nom: "Maghrebia" });
      if (maghrebiaCompany) {
        console.log(
          `🔧 Assigning company ${maghrebiaCompany.nom} (${maghrebiaCompany._id}) to quittance detail ${quittance._id}`
        );

        // Update the quittance in database
        await Quittance.findByIdAndUpdate(quittance._id, {
          companyId: maghrebiaCompany._id,
        });

        // Update the quittance object for this response
        quittance.companyId = maghrebiaCompany;
        console.log(
          `✅ Quittance detail ${quittance._id} updated with company ${maghrebiaCompany.nom}`
        );
      } else {
        console.log(
          `❌ Could not find Maghrebia company to assign to quittance detail ${quittance._id}`
        );
      }
    }

    // Format response
    const formattedQuittance = {
      _id: quittance._id,
      code_quittance: quittance.code_quittance,
      numero_contrat: quittance.numero_contrat,
      beneficiaire: quittance.beneficiaire,
      agence: quittance.agence,
      assurance: quittance.assurance,
      souscripteur: quittance.souscripteur,
      devise: quittance.devise,
      prime_totale: quittance.prime_totale,
      nature: quittance.nature,
      status: quittance.status,
      imageUrl: quittance.imageUrl,
      uploadedAt: quittance.uploadedAt,
      companyId: quittance.companyId,
      company: quittance.companyId, // Add company field for compatibility
      extractedData: quittance.extractedData,
      periode_assurance: quittance.extractedData?.periode_assurance || null,
      periode_assurance_debut: quittance.periode_assurance_debut || "",
      periode_assurance_fin: quittance.periode_assurance_fin || "",
    };

    res.json({
      success: true,
      quittance: formattedQuittance,
    });
  } catch (error) {
    console.error("Error fetching quittance:", error);
    res.status(500).json({
      error: "Failed to fetch quittance",
      success: false,
      details: error.message,
    });
  }
});

// Delete quittance by ID
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Find the quittance and ensure it belongs to the user
    const quittance = await Quittance.findOne({
      _id: id,
      userId: req.user.id,
    });

    if (!quittance) {
      return res.status(404).json({
        error: "Quittance not found",
        success: false,
      });
    }

    // Delete the quittance
    await Quittance.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Quittance deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting quittance:", error);
    res.status(500).json({
      error: "Failed to delete quittance",
      success: false,
      details: error.message,
    });
  }
});

// Retry failed quittance processing
router.post("/:id/retry", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Find the quittance and ensure it belongs to the user
    const quittance = await Quittance.findOne({
      _id: id,
      userId: req.user.id,
    });

    if (!quittance) {
      return res.status(404).json({
        error: "Quittance not found",
        success: false,
      });
    }

    // Check if quittance is in failed status
    if (quittance.status !== "failed") {
      return res.status(400).json({
        error: "Only failed quittances can be retried",
        success: false,
      });
    }

    // Update status to processing
    quittance.status = "processing";
    quittance.errorMessage = "";
    await quittance.save();

    // Here you could add logic to re-process the quittance
    // For now, we'll just update the status
    res.json({
      success: true,
      message: "Quittance retry initiated successfully",
      quittance: {
        id: quittance._id,
        status: quittance.status,
      },
    });
  } catch (error) {
    console.error("Error retrying quittance:", error);
    res.status(500).json({
      error: "Failed to retry quittance",
      success: false,
      details: error.message,
    });
  }
});

export default router;
