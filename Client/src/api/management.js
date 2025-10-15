import axios from "axios";

const API_URL = "http://127.0.0.1:9000/management";

// Create a separate instance for management APIs
const managementInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Add request interceptor for authentication
managementInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor to handle authentication errors
managementInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Don't logout immediately, just log the error
      console.error("Authentication error in management API:", error);
    }
    return Promise.reject(error);
  }
);

//cloudinary
export const handleFileUpload = async (uploadFile, fileType) => {
  const formData = new FormData();
  formData.append("file", uploadFile);
  formData.append("upload_preset", "BetterCallUs");
  formData.append("resource_type", fileType);
  try {
    const response = await axios.post(
      "https://api.cloudinary.com/v1_1/djfdv95aj/upload",
      formData
    );
    return response.data.secure_url;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const addAdminAbshore = (data) =>
  managementInstance.post(`/admin-abshore`, data);

export const getAdminsAbshore = () => managementInstance.get(`/admins-abshore`);

// Company Management APIs
export const addCompany = (data) =>
  managementInstance.post(`/addcompany`, data);

export const getCompanies = () => managementInstance.get(`/companies`);

export const getCompaniesWithFlag = () =>
  managementInstance.get(`/companies-with-flag`);

export const addCompanyManager = (data) =>
  managementInstance.post(`/addcompanymanager`, data);

export const getCompanyManagers = () =>
  managementInstance.get(`/companymanagers`);

// Finance Manager APIs
export const addFinanceManager = (data) =>
  managementInstance.post(`/addfinancemanager`, data);

export const getFinanceManagers = () =>
  managementInstance.get(`/financemanagers`);

// Agency Management APIs
export const addAgency = (data) => managementInstance.post(`/addagency`, data);

export const getAgencies = () => managementInstance.get(`/agencies`);

export const addAdminAgency = (data) => {
  console.log("API call data:", data);
  return managementInstance
    .post(`/addadminagency`, data)
    .then((response) => {
      console.log("API response:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("API error:", error.response?.data);
      throw error;
    });
};

export const getAdminAgencies = () => managementInstance.get(`/adminagencies`);

export const addAgent = (data) => {
  console.log("API call data:", data);
  return managementInstance
    .post(`/addagent`, data)
    .then((response) => {
      console.log("API response:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("API error:", error.response?.data);
      throw error;
    });
};

export const getAgents = () => managementInstance.get(`/agents`);

export const deleteAgent = (id) => managementInstance.delete(`/agent/${id}`);

export const getAgentsByAgencyId = (agencyId) =>
  managementInstance.get(`/agents${agencyId ? `?agencyId=${agencyId}` : ""}`);

export const getSuperAdminAbshoreById = (id) =>
  managementInstance.get(`/super-admin-abshore/${id}`);

export const getAdminAbshoreById = (id) =>
  managementInstance.get(`/admin-abshore/${id}`);

export const getCompanyManagerById = (id) =>
  managementInstance.get(`/companymanager/${id}`);

export const getFinanceManagerById = (id) =>
  managementInstance.get(`/financemanager/${id}`);

export const getAdminAgencyById = (id) =>
  managementInstance.get(`/adminagency/${id}`);

export const getAgentById = (id) => managementInstance.get(`/agent/${id}`);

export const getUserById = (id) => managementInstance.get(`/user/${id}`);

// New APIs for getting all users by type
export const getAllUsers = () => managementInstance.get(`/users`);

export const getUsersByRole = (role) =>
  managementInstance.get(`/users/role/${role}`);

export const getActiveUsers = () => managementInstance.get(`/users/active`);

export const getRecentUsers = (limit = 10) =>
  managementInstance.get(`/users/recent?limit=${limit}`);

export const searchUsers = (query) =>
  managementInstance.get(`/users/search?q=${encodeURIComponent(query)}`);

export const getOnlineUsers = () => managementInstance.get(`/users/online`);

// Super Admin specific APIs
export const getSuperAdmins = () => managementInstance.get(`/super-admins`);

export const updateUserProfile = (id, data) =>
  managementInstance
    .put(`/updateprofile/${id}`, data)
    .then((response) => {
      console.log("Profile update response:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("Profile update error:", error.response?.data);
      throw error;
    });

export const updateCompany = (id, data) =>
  managementInstance
    .put(`/companies/${id}`, data)
    .then((response) => {
      console.log("Company update response:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("Company update error:", error.response?.data);
      throw error;
    });

export const deleteCompany = (id) =>
  managementInstance.delete(`/companies/${id}`);

export const updateAgency = (id, data) =>
  managementInstance
    .put(`/agency/${id}`, data)
    .then((response) => {
      console.log("Agency update response:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("Agency update error:", error.response?.data);
      throw error;
    });

export const deleteAgency = (id) => managementInstance.delete(`/agency/${id}`);

export const deleteCompanyManager = (id) =>
  managementInstance.delete(`/companymanager/${id}`);

export const deleteAdminAgency = (id) =>
  managementInstance.delete(`/adminagency/${id}`);

export const getCompanyById = (id) => managementInstance.get(`/company/${id}`);

export const getAgencyById = (id) => managementInstance.get(`/agency/${id}`);

export const getAgencyOverview = (id) =>
  managementInstance.get(`/agency/${id}`);
