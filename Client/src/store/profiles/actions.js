import axios from "axios";
import {
  GET_PROFILE,
  GET_PROFILE_SUCCESS,
  GET_PROFILE_FAIL,
  UPDATE_PROFILE,
  UPDATE_PROFILE_SUCCESS,
  UPDATE_PROFILE_FAIL,
} from "./actionTypes";

import {
  getAdminAbshoreById,
  getCompanyManagerById,
  getFinanceManagerById,
  getAdminAgencyById,
} from "../../api/management";

export const getProfile = (id, role) => ({
  type: GET_PROFILE,
  payload: { id, role },
});

export const getProfileSuccess = (profile) => ({
  type: GET_PROFILE_SUCCESS,
  payload: profile,
});

export const getProfileFail = (error) => ({
  type: GET_PROFILE_FAIL,
  payload: error,
});

export const updateProfile = (profile) => ({
  type: UPDATE_PROFILE,
  payload: profile,
});

export const updateProfileSuccess = (profile) => ({
  type: UPDATE_PROFILE_SUCCESS,
  payload: profile,
});

export const updateProfileFail = (error) => ({
  type: UPDATE_PROFILE_FAIL,
  payload: error,
});

// Thunk action creator for fetching profile
export const fetchProfile = (id, role) => async (dispatch) => {
  try {
    dispatch(getProfile(id, role));
    let response;

    switch (role) {
      case "ADMIN_ABSHORE":
        response = await getAdminAbshoreById(id);
        break;
      case "COMPANY_MANAGER":
        response = await getCompanyManagerById(id);
        break;
      case "FINANCE_COMPANY_MANAGER":
        response = await getFinanceManagerById(id);
        break;
      case "ADMIN_AGENCY":
        response = await getAdminAgencyById(id);
        break;
      default:
        throw new Error("Invalid role");
    }

    console.log("API response:", response.data);
    dispatch(getProfileSuccess(response.data));
  } catch (error) {
    dispatch(getProfileFail(error));
  }
};

export const fetchAdminAgencyById = async (id) => {
  try {
    const response = await axios.get(`http://localhost:9000/management/adminagency/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching admin agency by ID:", error);
    return null;
  }
};