import fetch from "node-fetch";
import NotificationService from "./notificationService.js";

const BASE_URL = "http://localhost:9000/api/express";

class LicenseServiceError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = "LicenseServiceError";
    this.statusCode = statusCode;
  }
}

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.text();
    console.error("Erreur brute Laravel:", error);
    throw new LicenseServiceError(`Erreur Laravel: ${error}`, response.status);
  }
  return response.json();
}

async function createLicense(data) {
  try {
    const licenseData = {
      type: data.type,
      status: data.status,
      price: data.price,
      description: data.description,
      stripe_checkout_id: data.stripe_checkout_id,
      stripe_payment_intent_id: data.stripe_payment_intent_id,
      activated_at: data.activated_at,
      mongo_company_id: data.mongo_company_id,
      verification_code: data.verification_code,
      licence_request_id: data.licence_request_id,
      start_date: data.start_date,
      end_date: data.end_date,
      requested_at: data.requested_at,
      validated_at: data.validated_at,
      company_email: data.company_email,
    };

    const response = await fetch(`${BASE_URL}/licences`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(licenseData),
    });

    const result = await handleResponse(response);

    // Envoyer une notification de création de licence
    await NotificationService.notifyLicenceCreated(result);

    return result;
  } catch (err) {
    console.error("Erreur lors de la création de la licence:", err);
    throw err;
  }
}

async function getLicenseByCompanyId(companyId) {
  try {
    const response = await fetch(`${BASE_URL}/licences/company/${companyId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    return handleResponse(response);
  } catch (err) {
    console.error("Erreur lors de la récupération de la licence:", err);
    throw err;
  }
}

async function checkLicenseStatus(companyId) {
  try {
    const response = await fetch(`${BASE_URL}/licences/check/${companyId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    return handleResponse(response);
  } catch (err) {
    console.error(
      "Erreur lors de la vérification du statut de la licence:",
      err
    );
    throw err;
  }
}

async function getAllLicenses() {
  try {
    const response = await fetch(`${BASE_URL}/licences`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    return handleResponse(response);
  } catch (err) {
    console.error("Erreur lors de la récupération des licences:", err);
    throw err;
  }
}

async function deleteLicense(licenseId) {
  try {
    const response = await fetch(`${BASE_URL}/licences/${licenseId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    return handleResponse(response);
  } catch (err) {
    console.error("Erreur lors de la suppression de la licence:", err);
    throw err;
  }
}

async function getLicenseById(licenseId) {
  try {
    const response = await fetch(`${BASE_URL}/licences/${licenseId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    return handleResponse(response);
  } catch (err) {
    console.error("Erreur lors de la récupération de la licence:", err);
    throw err;
  }
}

async function getLicenseStatus(licenseId) {
  try {
    const response = await fetch(`${BASE_URL}/licences/${licenseId}/status`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    return handleResponse(response);
  } catch (err) {
    console.error(
      "Erreur lors de la récupération du statut de la licence:",
      err
    );
    throw err;
  }
}

// License Request Functions
async function getAllLicenseRequests() {
  try {
    const response = await fetch(`${BASE_URL}/licence-requests`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    return handleResponse(response);
  } catch (err) {
    console.error(
      "Erreur lors de la récupération des demandes de licence:",
      err
    );
    throw err;
  }
}

async function createLicenseRequest(data) {
  try {
    console.log("=== LICENSE SERVICE DEBUG ===");
    console.log("Sending data to Laravel:", data);
    console.log("mongo_company_id in data:", data.mongo_company_id);

    const response = await fetch(`${BASE_URL}/licence-requests`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await handleResponse(response);

    console.log("=== LARAVEL RESPONSE ===");
    console.log("Response from Laravel:", result);
    console.log("mongo_company_id in response:", result.mongo_company_id);

    // Envoyer une notification de nouvelle demande de licence
    await NotificationService.notifyNewLicenceRequest(result);

    return result;
  } catch (err) {
    console.error("Erreur lors de la création de la demande de licence:", err);
    throw err;
  }
}

async function updateLicenseRequest(requestId, data) {
  try {
    const response = await fetch(`${BASE_URL}/licence-requests/${requestId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    return handleResponse(response);
  } catch (err) {
    console.error(
      "Erreur lors de la mise à jour de la demande de licence:",
      err
    );
    throw err;
  }
}

async function deleteLicenseRequest(requestId) {
  try {
    const response = await fetch(`${BASE_URL}/licence-requests/${requestId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    return handleResponse(response);
  } catch (err) {
    console.error(
      "Erreur lors de la suppression de la demande de licence:",
      err
    );
    throw err;
  }
}

// Payment Functions
async function getAllPayments() {
  try {
    const response = await fetch(`${BASE_URL}/payments`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await handleResponse(response);

    if (result.status === "success" && result.data && result.data.data) {
      return result.data.data;
    }

    return result.data || result; // Fallback
  } catch (err) {
    console.error("Erreur lors de la récupération des paiements:", err);
    throw err;
  }
}

async function createPayment(data) {
  try {
    const response = await fetch(`${BASE_URL}/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    return handleResponse(response);
  } catch (err) {
    console.error("Erreur lors de la création du paiement:", err);
    throw err;
  }
}

async function getPaymentById(paymentId) {
  try {
    const response = await fetch(`${BASE_URL}/payments/${paymentId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await handleResponse(response);

    // Extract the actual payment from the Laravel response structure
    if (result.status === "success" && result.data) {
      return result.data; // Return the actual payment object
    }

    return result; // Fallback
  } catch (err) {
    console.error("Erreur lors de la récupération du paiement:", err);
    throw err;
  }
}

async function updatePayment(paymentId, data) {
  try {
    const response = await fetch(`${BASE_URL}/payments/${paymentId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    return handleResponse(response);
  } catch (err) {
    console.error("Erreur lors de la mise à jour du paiement:", err);
    throw err;
  }
}

async function deletePayment(paymentId) {
  try {
    const response = await fetch(`${BASE_URL}/payments/${paymentId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    return handleResponse(response);
  } catch (err) {
    console.error("Erreur lors de la suppression du paiement:", err);
    throw err;
  }
}

async function updatePaymentStatus(paymentId, status) {
  try {
    const response = await fetch(`${BASE_URL}/payments/${paymentId}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });

    return handleResponse(response);
  } catch (err) {
    console.error("Erreur lors de la mise à jour du statut du paiement:", err);
    throw err;
  }
}

async function getLicencePayments(licenceId) {
  try {
    const response = await fetch(`${BASE_URL}/payments/licence/${licenceId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await handleResponse(response);

    // Extract the actual payments from the Laravel response structure
    if (result.status === "success" && result.data) {
      return result.data; // Return the actual payments array
    }

    return result; // Fallback
  } catch (err) {
    console.error(
      "Erreur lors de la récupération des paiements de la licence:",
      err
    );
    throw err;
  }
}

async function getPaymentsByCompanyId(companyId) {
  try {
    const response = await fetch(`${BASE_URL}/payments/company/${companyId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await handleResponse(response);

    // Extract the actual payments from the Laravel response structure
    if (result.status === "success" && result.data && result.data.data) {
      return result.data.data; // Return the actual payments array
    }

    return result.data || result; // Fallback
  } catch (err) {
    console.error(
      "Erreur lors de la récupération des paiements par company ID:",
      err
    );
    throw err;
  }
}

async function getPaymentsByLicenceId(licenceId) {
  try {
    const response = await fetch(
      `${BASE_URL}/payments/by-licence/${licenceId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const result = await handleResponse(response);

    // Extract the actual payments from the Laravel response structure
    if (result.status === "success" && result.data) {
      return result; // Return the full result with payments, company_id, and licence_info
    }

    return result; // Fallback
  } catch (err) {
    console.error(
      "Erreur lors de la récupération des paiements par licence ID:",
      err
    );
    throw err;
  }
}

export {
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
  getAllPayments,
  createPayment,
  getPaymentById,
  updatePayment,
  deletePayment,
  updatePaymentStatus,
  getLicencePayments,
  getPaymentsByCompanyId,
  getPaymentsByLicenceId,
  LicenseServiceError,
};
