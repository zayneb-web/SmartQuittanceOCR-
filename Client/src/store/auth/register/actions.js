import {
  REGISTER_USER,
  REGISTER_USER_SUCCESSFUL,
  REGISTER_USER_FAILED,
} from "./actionTypes";
import { signupSuperAdminAbshore } from "../../../api/auth";

export const registerUser = (user, history) => async (dispatch) => {
  dispatch({ type: REGISTER_USER });
  try {
    const res = await signupSuperAdminAbshore(user);
    dispatch({ type: REGISTER_USER_SUCCESSFUL, payload: res.data.user });
    if (history) history("/login");
  } catch (err) {
    dispatch({
      type: REGISTER_USER_FAILED,
      payload: err.response?.data?.message || "An error occurred",
    });
  }
};

export const registerUserSuccessful = (user) => {
  return {
    type: REGISTER_USER_SUCCESSFUL,
    payload: user,
  };
};

export const registerUserFailed = (user) => {
  return {
    type: REGISTER_USER_FAILED,
    payload: user,
  };
};
