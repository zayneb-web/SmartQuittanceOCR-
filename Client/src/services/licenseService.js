import instance from "../api/axiosInstance";
import axios from "axios";

// Create a separate instance for public endpoints (no authentication required)
const publicInstance = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  withCredentials: true,
});

// Custom Error for better error handling
class LicenseServiceError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = "LicenseServiceError";
    this.statusCode = statusCode;
  }
}

// --- License Functions ---

export const createLicense = async (data) => {
  return instance.post(`/licences`, data);
};

export const createLicence = async (data) => {
  return instance.post(`/licences`, data);
};

export const getLicenseByCompanyId = async (companyId) => {
  return instance.get(`/licences/company/${companyId}`);
};

export const checkLicenseStatus = async (companyId) => {
  return instance.get(`/licences/check/${companyId}`);
};

export const getAllLicenses = async () => {
  return instance.get(`/licences`);
};

export const deleteLicense = async (licenseId) => {
  return instance.delete(`/licences/${licenseId}`);
};

export const getLicenseById = async (licenseId) => {
  return instance.get(`/licences/${licenseId}`);
};

export const updateLicense = async (licenseId, data) => {
  return instance.put(`/licences/${licenseId}`, data);
};

export const renewLicense = async (licenseId) => {
  return instance.post(`/licences/${licenseId}/renew`);
};

export const getLicenseStatus = async (licenseId) => {
  return instance.get(`/licences/${licenseId}/status`);
};

// --- Payment Functions ---
export const getAllPayments = async () => {
  try {
    // First, get the first page to understand pagination structure
    const firstPageResponse = await instance.get(`/payments`);
    console.log("First page response:", firstPageResponse);

    if (firstPageResponse?.data?.data?.last_page > 1) {
      // If there are multiple pages, fetch all of them
      const allPayments = [];
      const totalPages = firstPageResponse.data.data.last_page;

      // Add first page data
      if (firstPageResponse.data.data.data) {
        allPayments.push(...firstPageResponse.data.data.data);
      }

      // Fetch remaining pages
      for (let page = 2; page <= totalPages; page++) {
        console.log(`Fetching page ${page} of ${totalPages}`);
        const pageResponse = await instance.get(`/payments?page=${page}`);
        if (pageResponse?.data?.data?.data) {
          allPayments.push(...pageResponse.data.data.data);
        }
      }

      // Return in the same format as single page
      return {
        data: {
          status: "success",
          data: {
            current_page: 1,
            data: allPayments,
            first_page_url: firstPageResponse.data.data.first_page_url,
            from: 1,
            last_page: 1,
            last_page_url: firstPageResponse.data.data.last_page_url,
            next_page_url: null,
            path: firstPageResponse.data.data.path,
            per_page: allPayments.length,
            prev_page_url: null,
            to: allPayments.length,
            total: allPayments.length,
          },
        },
        status: 200,
        statusText: "OK",
        headers: firstPageResponse.headers,
        config: firstPageResponse.config,
      };
    }

    // If only one page, return as is
    return firstPageResponse;
  } catch (error) {
    console.error("Payment API error:", error);
    // If authentication fails, try with public instance
    if (error.response?.status === 401) {
      console.log("Authentication failed, trying public endpoint...");
      return await publicInstance.get(`/payments`);
    }
    throw error;
  }
};

export const getPaymentsByCompanyId = async (companyId) => {
  try {
    const response = await instance.get(`/payments/company/${companyId}`);
    console.log("Company payments API response:", response);

    // Extract the actual payments from the Laravel response structure
    if (
      response?.data?.status === "success" &&
      response.data.data &&
      response.data.data.data
    ) {
      return {
        data: {
          status: "success",
          data: {
            current_page: 1,
            data: response.data.data.data,
            first_page_url: response.data.data.first_page_url,
            from: 1,
            last_page: 1,
            last_page_url: response.data.data.last_page_url,
            next_page_url: null,
            path: response.data.data.path,
            per_page: response.data.data.data.length,
            prev_page_url: null,
            to: response.data.data.data.length,
            total: response.data.data.data.length,
          },
        },
        status: 200,
        statusText: "OK",
        headers: response.headers,
        config: response.config,
      };
    }

    return response;
  } catch (error) {
    console.error("Company payments API error:", error);
    throw error;
  }
};

export const createPayment = async (data) => {
  return instance.post(`/payments`, data);
};

export const getPaymentById = async (paymentId) => {
  return instance.get(`/payments/${paymentId}`);
};

export const updatePayment = async (paymentId, data) => {
  return instance.put(`/payments/${paymentId}`, data);
};

export const deletePayment = async (paymentId) => {
  return instance.delete(`/payments/${paymentId}`);
};

export const updatePaymentStatus = async (paymentId, status) => {
  return instance.put(`/payments/${paymentId}/status`, { status });
};

export const getLicencePayments = async (licenceId) => {
  return instance.get(`/payments/licence/${licenceId}`);
};

export const getPaymentsByLicenceId = async (licenceId) => {
  try {
    const response = await instance.get(`/payments/by-licence/${licenceId}`);
    console.log("Licence payments API response:", response);

    // Extract the actual payments from the Laravel response structure
    if (response?.data?.status === "success" && response.data.data) {
      return {
        data: {
          status: "success",
          data: {
            current_page: 1,
            data: response.data.data,
            first_page_url: null,
            from: 1,
            last_page: 1,
            last_page_url: null,
            next_page_url: null,
            path: null,
            per_page: response.data.data.length,
            prev_page_url: null,
            to: response.data.data.length,
            total: response.data.data.length,
          },
        },
        status: 200,
        statusText: "OK",
        headers: response.headers,
        config: response.config,
      };
    }

    return response;
  } catch (error) {
    console.error("Licence payments API error:", error);
    throw error;
  }
};

export { LicenseServiceError };
