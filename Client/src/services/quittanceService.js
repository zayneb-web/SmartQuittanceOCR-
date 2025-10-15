import instance from "../api/axiosInstance";

const API_URL = "http://127.0.0.1:9000/api";

class QuittanceService {
  static async uploadQuittance(files, companyName) {
    try {
      const formData = new FormData();

      files.forEach((file) => {
        formData.append("files", file);
      });

      formData.append("company_name", companyName);

      const response = await instance.post(
        `${API_URL}/quittances/batch-upload`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          timeout: 300000, // 5 minutes
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error uploading batch quittances:", error);
      throw error;
    }
  }

  // Get user's quittances (paginated list)
  static async getQuittances(
    page = 1,
    limit = 10,
    filters = {},
    userRole = null
  ) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...filters,
      });

      let endpoint = `${API_URL}/quittances`;

      // For admin users, use the admin endpoint
      if (userRole === "SUPER_ADMIN_ABSHORE" || userRole === "ADMIN_ABSHORE") {
        endpoint = `${API_URL}/quittances/admin/all`;
      }

      const fullUrl = `${endpoint}?${params}`;
      console.log("QuittanceService - API URL:", fullUrl);
      console.log("QuittanceService - User Role:", userRole);
      console.log(
        "QuittanceService - AuthUser from localStorage:",
        localStorage.getItem("authUser")
      );

      const response = await instance.get(fullUrl);

      console.log("QuittanceService - Response:", response.data);

      return response.data;
    } catch (error) {
      console.error("Error fetching quittances:", error);
      console.error("Error response:", error.response?.data);

      // If admin parameter fails, try without it
      if (userRole === "SUPER_ADMIN_ABSHORE" || userRole === "ADMIN_ABSHORE") {
        console.log("Retrying without admin parameter...");
        try {
          const params = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
            ...filters,
          });

          const response = await instance.get(
            `${API_URL}/quittances?${params}`
          );
          console.log("QuittanceService - Retry Response:", response.data);
          return response.data;
        } catch (retryError) {
          console.error("Retry also failed:", retryError);
          throw retryError;
        }
      }

      throw error;
    }
  }

  // Get specific quittance with full data
  static async getQuittanceById(id) {
    try {
      const response = await instance.get(`${API_URL}/quittances/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching quittance:", error);
      throw error;
    }
  }

  // Delete quittance
  static async deleteQuittance(id) {
    try {
      const response = await instance.delete(`${API_URL}/quittances/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting quittance:", error);
      throw error;
    }
  }

  // Retry failed quittance processing
  static async retryQuittance(quittanceId) {
    try {
      const response = await instance.post(
        `${API_URL}/quittances/${quittanceId}/retry`
      );
      return response.data;
    } catch (error) {
      console.error("Error retrying quittance:", error);
      throw error;
    }
  }

  // Validate quittance (change status from processed to validated)
  static async validateQuittance(quittanceId, extractedData) {
    try {
      const response = await instance.put(
        `${API_URL}/quittances/${quittanceId}/validate`,
        { extractedData }
      );
      return response.data;
    } catch (error) {
      console.error("Error validating quittance:", error);
      throw error;
    }
  }

  static formatExtractedData(extractedData) {
    if (!extractedData) return {};

    return {
      contractNumber: extractedData.num_contrat || "",
      insurancePeriod: {
        startDate: extractedData["Periode d'assurance"]?.date_debut || "",
        endDate: extractedData["Periode d'assurance"]?.date_fin || "",
      },
      quittanceNumber: extractedData["numero quittance"] || "",
      risk: extractedData.risque || "",
      premium: extractedData.prime || "",
      code: extractedData.code || "",
      contractCost: extractedData["COUT DE CONTRAT"] || "",
      insured: {
        name: extractedData.assure?.["nom et prenom"] || "",
        address: extractedData.assure?.adresse || "",
        postalCode: extractedData.assure?.["code postal"] || "",
      },
      per: extractedData.PER || "",
      tax: {
        tax: extractedData.taxe?.taxe || "",
        fg: extractedData.taxe?.fg || "",
      },
      amountToPay: extractedData["somme a payer"] || "",
      total: extractedData.total || "",
    };
  }

  // Helper method to get status color for UI
  static getStatusColor(status) {
    switch (status) {
      case "validated":
        return "success";
      case "processed":
        return "info";
      case "completed":
        return "success";
      case "processing":
        return "warning";
      case "failed":
        return "danger";
      default:
        return "secondary";
    }
  }

  // Helper method to get status text for UI
  static getStatusText(status) {
    switch (status) {
      case "validated":
        return "Validated";
      case "processed":
        return "Processed";
      case "completed":
        return "Completed";
      case "processing":
        return "Processing";
      case "failed":
        return "Failed";
      default:
        return "Unknown";
    }
  }

  // Helper method to validate file before upload
  static validateFile(file) {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/bmp",
    ];

    if (!file) {
      throw new Error("No file selected");
    }

    if (file.size > maxSize) {
      throw new Error("File size must be less than 10MB");
    }

    if (!allowedTypes.includes(file.type)) {
      throw new Error("Only image files are allowed (JPEG, PNG, GIF, BMP)");
    }

    return true;
  }
}

export default QuittanceService;
