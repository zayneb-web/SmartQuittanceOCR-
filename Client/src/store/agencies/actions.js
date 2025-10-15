import {
  GET_AGENCIES,
  GET_AGENCIES_SUCCESS,
  GET_AGENCIES_FAIL,
  ADD_NEW_AGENCY,
  ADD_AGENCY_SUCCESS,
  ADD_AGENCY_FAIL,
  UPDATE_AGENCY,
  UPDATE_AGENCY_SUCCESS,
  UPDATE_AGENCY_FAIL,
  DELETE_AGENCY,
  DELETE_AGENCY_SUCCESS,
  DELETE_AGENCY_FAIL,
  GET_AGENCY_BY_ID,
  GET_AGENCY_BY_ID_SUCCESS,
  GET_AGENCY_BY_ID_FAIL,
} from "./actionTypes";

import {
  getAgencies as getAgenciesApi,
  addAgency as addAgencyApi,
  updateAgency as updateAgencyApi,
  deleteAgency as deleteAgencyApi,
  getAgencyById as getAgencyByIdApi,
} from "../../api/management";

export const getAgencies = () => ({
  type: GET_AGENCIES,
});

export const getAgenciesSuccess = (agencies) => ({
  type: GET_AGENCIES_SUCCESS,
  payload: agencies,
});

export const getAgenciesFail = (error) => ({
  type: GET_AGENCIES_FAIL,
  payload: error,
});

export const fetchAgencies = () => async (dispatch) => {
  try {
    dispatch(getAgencies());
    const response = await getAgenciesApi();
    dispatch(getAgenciesSuccess(response.data));
  } catch (error) {
    dispatch(
      getAgenciesFail(
        error.response?.data?.message || "Une erreur est survenue"
      )
    );
  }
};

export const addNewAgency = (agency) => async (dispatch) => {
  try {
    console.log("Adding new agency with data:", agency);
    dispatch({ type: ADD_NEW_AGENCY });
    const response = await addAgencyApi(agency);
    console.log("API Response:", response);
    dispatch(addAgencySuccess(response.data));
    return response.data;
  } catch (error) {
    console.error("Error adding agency:", error.response?.data || error);
    dispatch(
      addAgencyFail(
        error.response?.data?.message ||
          "Une erreur est survenue lors de l'ajout de l'agence"
      )
    );
    throw error;
  }
};

export const addAgencySuccess = (agency) => ({
  type: ADD_AGENCY_SUCCESS,
  payload: agency,
});

export const addAgencyFail = (error) => ({
  type: ADD_AGENCY_FAIL,
  payload: error,
});

export const updateAgency = (agency) => async (dispatch) => {
  try {
    dispatch({
      type: UPDATE_AGENCY,
      payload: agency,
    });
    const response = await updateAgencyApi(agency._id, agency);
    console.log("Update Agency API Full Response Object:", response);
    console.log("Update Agency API Response Data Property:", response?.data);

    let updatedAgencyData = null;
    if (response?.data?.agency) {
      updatedAgencyData = response.data.agency;
    } else if (response?.agency) {
      console.warn(
        "'agency' object found directly on response object. Unexpected format.",
        response
      );
      updatedAgencyData = response.agency;
    }

    if (updatedAgencyData) {
      dispatch(updateAgencySuccess(updatedAgencyData));
      return updatedAgencyData;
    } else {
      console.error(
        "Update Agency Response did not contain expected 'agency' object.",
        response
      );
      throw new Error(
        "Invalid response format: Missing expected 'agency' object in response."
      );
    }
  } catch (error) {
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "Une erreur est survenue lors de la mise à jour";
    dispatch(updateAgencyFail(errorMessage));
    return Promise.reject(errorMessage);
  }
};

export const updateAgencySuccess = (agency) => ({
  type: UPDATE_AGENCY_SUCCESS,
  payload: agency,
});

export const updateAgencyFail = (error) => ({
  type: UPDATE_AGENCY_FAIL,
  payload: error,
});

export const deleteAgency = (id) => async (dispatch) => {
  try {
    dispatch({
      type: DELETE_AGENCY,
      payload: id,
    });
    const response = await deleteAgencyApi(id);
    if (response && (response.status === 200 || response.status === 204)) {
      dispatch(deleteAgencySuccess(id));
      return response.data;
    }
    throw new Error("Invalid response format");
  } catch (error) {
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "Une erreur est survenue lors de la suppression";
    dispatch(deleteAgencyFail(errorMessage));
    throw new Error(errorMessage);
  }
};

export const deleteAgencySuccess = (id) => ({
  type: DELETE_AGENCY_SUCCESS,
  payload: id,
});

export const deleteAgencyFail = (error) => ({
  type: DELETE_AGENCY_FAIL,
  payload: error,
});

export const getAgencyById = () => ({
  type: GET_AGENCY_BY_ID,
});

export const getAgencyByIdSuccess = (agency) => ({
  type: GET_AGENCY_BY_ID_SUCCESS,
  payload: agency,
});

export const getAgencyByIdFail = (error) => ({
  type: GET_AGENCY_BY_ID_FAIL,
  payload: error,
});

export const fetchAgencyById = (id) => async (dispatch) => {
  try {
    dispatch(getAgencyById());
    const response = await getAgencyByIdApi(id);
    dispatch(getAgencyByIdSuccess(response.data.agency));
  } catch (error) {
    dispatch(
      getAgencyByIdFail(
        error.response?.data?.message || "Une erreur est survenue"
      )
    );
  }
};
