import {
  LOGIN_USER,
  LOGIN_SUCCESS,
  LOGOUT_USER,
  LOGOUT_USER_SUCCESS,
  API_ERROR,
  SOCIAL_LOGIN,
  LOGIN_FAIL,
} from "./actionTypes";
import { login } from "../../../api/auth";

export const loginUser = (user) => async (dispatch) => {
  // Dispatch LOGIN_USER to set loading state and clear previous errors
  dispatch({ type: LOGIN_USER });

  try {
    console.log("Login attempt with data:", {
      email: user.email,
      password: "***",
    });
    console.log("Making login request to backend...");

    const res = await login(user);
    console.log("Login response:", res);

    const { token, user: userData } = res.data;
    localStorage.setItem("token", token);
    localStorage.setItem("authUser", JSON.stringify(userData));
    dispatch({ type: LOGIN_SUCCESS, payload: userData });

    // Retourner true pour indiquer le succès
    return { success: true, userData };
  } catch (err) {
    console.error("Login error details:", {
      status: err.response?.status,
      statusText: err.response?.statusText,
      data: err.response?.data,
      message: err.message,
    });

    const errorMessage =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "An error occurred during login";

    console.error("Final error message:", errorMessage);

    dispatch({
      type: LOGIN_FAIL,
      payload: errorMessage,
    });

    // Retourner false pour indiquer l'échec
    return { success: false, error: errorMessage };
  }
};

export const loginSuccess = (user) => {
  return {
    type: LOGIN_SUCCESS,
    payload: user,
  };
};

export const logoutUser = () => {
  // Nettoyer le localStorage
  localStorage.removeItem("token");
  localStorage.removeItem("authUser");

  return {
    type: LOGOUT_USER,
    payload: {},
  };
};

export const logoutUserSuccess = () => {
  return {
    type: LOGOUT_USER_SUCCESS,
    payload: {},
  };
};

export const apiError = (error) => {
  return {
    type: API_ERROR,
    payload: error,
  };
};

export const socialLogin = (type) => {
  return {
    type: SOCIAL_LOGIN,
    payload: { type },
  };
};
