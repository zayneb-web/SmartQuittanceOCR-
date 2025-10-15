import mongoose from "mongoose";

const QuittanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
    required: true,
  },
  imageUrl: {
    type: String,
    default: "",
  },
  cloudinaryPublicId: {
    type: String,
    default: "",
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },

  // Core quittance data
  code_quittance: {
    type: String,
    default: null,
  },
  numero_contrat: {
    type: String,
    default: "",
  },
  beneficiaire: {
    type: String,
    default: "",
  },
  agence: {
    type: String,
    default: "",
  },
  assurance: {
    type: String,
    default: "",
  },
  souscripteur: {
    type: String,
    default: "",
  },
  devise: {
    type: String,
    default: "dinar",
  },
  prime_totale: {
    type: Number,
    default: 0,
  },
  memo_reglement: {
    type: String,
    default: null,
  },
  // Insurance period fields for easy access
  periode_assurance_debut: {
    type: String,
    default: "",
  },
  periode_assurance_fin: {
    type: String,
    default: "",
  },

  // Nature of the document (quittance, prime, ristourne, bonification, participation)
  nature: {
    type: String,
    enum: [
      "quittance",
      "prime",
      "ristourne",
      "bonification",
      "participation_benefices",
    ],
    default: "quittance",
  },

  // Additional extracted OCR data (comprehensive structure)
  extractedData: {
    // Core fields
    assurance: String,
    numero_quittance: String,
    agence: String,
    souscripteur: String,
    adresse: String,
    ville: String,
    code_postal: String,
    assure: mongoose.Schema.Types.Mixed, // Can be string or object
    num_contrat: String,
    fractionnement: String,
    numero_aliment: String,

    // Period
    periode_assurance: {
      date_debut: String,
      date_fin: String,
    },

    // Financial fields
    prime_base: String,
    prime_annexe: String,
    frais: String,
    taxe_base: String,
    taxes_annexes: String,
    fpcsr: String,
    fpac: String,
    fga: String,
    prime_totale: String,

    // Vehicle fields
    categorie_risque: String,
    immatriculation: String,
    marque: String,
    type_vehicule: String,
    date_emission: String,

    // Legacy fields for compatibility
    risque: String,
    prime: String,
    code: String,
    cout_contrat: String,
    per: String,
    taxe: {
      taxe: String,
      fg: String,
    },
    somme_a_payer: String,
    total: String,

    // Metadata
    format_used: String,
    source_file: String,
  },

  // Status for processing
  status: {
    type: String,
    enum: ["processed", "failed", "validated"],
    default: "processed",
  },

  // Error message if processing failed
  errorMessage: {
    type: String,
  },

  // Audit fields
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Indexes for fast queries (simplified for testing)
QuittanceSchema.index({ userId: 1, uploadedAt: -1 }); // For user's quittances list
QuittanceSchema.index({ companyId: 1 }); // For company filtering
QuittanceSchema.index({ status: 1 }); // For status filtering
QuittanceSchema.index(
  { userId: 1, numero_contrat: 1 },
  { unique: true, sparse: true }
); // Use contract number as primary key

// Update the updatedAt field before saving
QuittanceSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

const Quittance = mongoose.model("Quittance", QuittanceSchema);
export default Quittance;
