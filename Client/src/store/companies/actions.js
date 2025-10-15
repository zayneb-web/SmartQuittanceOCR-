import {
  GET_COMPANIES,
  GET_COMPANIES_FAIL,
  GET_COMPANIES_SUCCESS,
  GET_COMPANY_DETAIL,
  UPDATE_COMPANY,
  UPDATE_COMPANY_SUCCESS,
  UPDATE_COMPANY_FAIL,
  DELETE_COMPANY,
  DELETE_COMPANY_SUCCESS,
  DELETE_COMPANY_FAIL,
  GET_COMPANY_DETAIL_FAIL,
  GET_COMPANY_DETAIL_SUCCESS,
  ADD_COMPANY,
  ADD_COMPANY_SUCCESS,
  ADD_COMPANY_FAIL,
} from "./actionTypes";
import {
  getCompanies as getCompaniesApi,
  addCompany as addCompanyApi,
  updateCompany as updateCompanyApi,
  deleteCompany as deleteCompanyApi,
  getCompanyById as getCompanyByIdApi,
} from "../../api/management";

export const getCompanies = () => ({
  type: GET_COMPANIES,
});

export const getCompaniesSuccess = (companies) => ({
  type: GET_COMPANIES_SUCCESS,
  payload: companies,
});

export const getCompaniesFail = (error) => ({
  type: GET_COMPANIES_FAIL,
  payload: error,
});

export const fetchCompanies = () => async (dispatch) => {
  try {
    dispatch(getCompanies());
    const response = await getCompaniesApi();
    dispatch(getCompaniesSuccess(response.data));
  } catch (error) {
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "Une erreur est survenue lors du chargement des entreprises";
    dispatch(getCompaniesFail(errorMessage));
  }
};

export const updateCompany = (company) => async (dispatch) => {
  try {
    dispatch({
      type: UPDATE_COMPANY,
      payload: company,
    });
    const response = await updateCompanyApi(company._id, company);
    if (response && response.data) {
      dispatch(updateCompanySuccess(response.data.company));
      return response.data.company;
    }
    // If response or response.data is missing, consider it a format error
    throw new Error("Invalid response format");
  } catch (error) {
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "Une erreur est survenue lors de la mise à jour";
    dispatch(updateCompanyFail(errorMessage));
    // Do not re-throw the error here if you handle it in the component
    return Promise.reject(errorMessage); // Reject the promise on failure
  }
};

export const updateCompanySuccess = (company) => ({
  type: UPDATE_COMPANY_SUCCESS,
  payload: company,
});

export const updateCompanyFail = (error) => ({
  type: UPDATE_COMPANY_FAIL,
  payload: error,
});

export const deleteCompany = (id) => async (dispatch) => {
  try {
    dispatch({
      type: DELETE_COMPANY,
      payload: id,
    });
    const response = await deleteCompanyApi(id);
    // Check for successful status code (e.g., 200, 204) instead of just response.data
    if (response && (response.status === 200 || response.status === 204)) {
      dispatch(deleteCompanySuccess(id));
      return response.data; // Return response data, might be empty for 204
    } else {
      // If the status is not 200 or 204, even if response exists, treat as an API error
      const errorMessage =
        response?.data?.message ||
        `API returned status ${response?.status}` ||
        "Unknown API error";
      // Throw a new Error instead of returning Promise.reject
      throw new Error(errorMessage);
    }
  } catch (error) {
    if (error.response?.status === 404) {
      console.log("Company not found, refreshing list...");
      throw new Error("Company not found in database");
    }
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "Une erreur est survenue lors de la suppression";
    dispatch(deleteCompanyFail(errorMessage));
    throw new Error(errorMessage);
  }
};

export const deleteCompanySuccess = (id) => ({
  type: DELETE_COMPANY_SUCCESS,
  payload: id,
});

export const deleteCompanyFail = (error) => ({
  type: DELETE_COMPANY_FAIL,
  payload: error,
});

export const getCompanyDetail = (companyId) => ({
  type: GET_COMPANY_DETAIL,
  companyId,
});

export const getCompanyDetailSuccess = (companyDetails) => ({
  type: GET_COMPANY_DETAIL_SUCCESS,
  payload: companyDetails,
});

export const getCompanyDetailFail = (error) => ({
  type: GET_COMPANY_DETAIL_FAIL,
  payload: error,
});

export const addCompany = (company) => ({
  type: ADD_COMPANY,
  payload: company,
});

export const addCompanySuccess = (company) => ({
  type: ADD_COMPANY_SUCCESS,
  payload: company,
});

export const addCompanyFail = (error) => ({
  type: ADD_COMPANY_FAIL,
  payload: error,
});

export const createCompany = (company) => async (dispatch) => {
  try {
    dispatch(addCompany(company));
    const response = await addCompanyApi(company);
    if (response && response.data) {
      dispatch(addCompanySuccess(response.data));
      return response.data; // Return added company data
    }
    throw new Error("Invalid response format");
  } catch (error) {
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "Une erreur est survenue lors de l'ajout de l'entreprise";
    dispatch(addCompanyFail(errorMessage));
    // Do not re-throw the error here if you handle it in the component
    return Promise.reject(errorMessage); // Indicate failure
  }
};

export const fetchCompanyById = (id) => async (dispatch) => {
  try {
    dispatch(getCompanyDetail(id));
    console.log("Fetching company by ID:", id);
    const response = await getCompanyByIdApi(id);
    console.log("Company API response:", response);
    dispatch(getCompanyDetailSuccess(response.data.company));
    return response.data.company;
  } catch (error) {
    console.error("Company fetch error:", error);
    console.error("Error response:", error.response);

    let errorMessage =
      "Une erreur est survenue lors du chargement de l'entreprise";

    if (error.response?.status === 404) {
      errorMessage = "Entreprise non trouvée. Vérifiez l'ID de l'entreprise.";
    } else if (error.response?.status === 403) {
      errorMessage =
        "Accès refusé. Vous n'avez pas les permissions pour voir cette entreprise.";
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    dispatch(getCompanyDetailFail(errorMessage));
    return Promise.reject(errorMessage);
  }
};
