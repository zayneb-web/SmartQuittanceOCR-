import { call, put, takeEvery } from "redux-saga/effects";

import { GET_PROFILE, UPDATE_PROFILE } from "./actionTypes";

import {
  getProfileSuccess,
  getProfileFail,
  updateProfileSuccess,
  updateProfileFail,
} from "./actions";

import {
  getAdminAbshoreById,
  getCompanyManagerById,
  getFinanceManagerById,
  getAdminAgencyById,
} from "../../api/management";

function* fetchProfile({ payload: { id, role } }) {
  try {
    let response;
    switch (role) {
      case "admin-abshore":
        response = yield call(getAdminAbshoreById, id);
        break;
      case "company-manager":
        response = yield call(getCompanyManagerById, id);
        break;
      case "finance-manager":
        response = yield call(getFinanceManagerById, id);
        break;
      case "admin-agency":
        response = yield call(getAdminAgencyById, id);
        break;
      default:
        throw new Error("Invalid role");
    }
    yield put(getProfileSuccess(response.data));
  } catch (error) {
    yield put(getProfileFail(error));
  }
}

function* updateProfile({ payload }) {
  try {
    // Here you would call your update API
    // For now, we'll just simulate a successful update
    yield put(updateProfileSuccess(payload));
  } catch (error) {
    yield put(updateProfileFail(error));
  }
}

function* profilesSaga() {
  yield takeEvery(GET_PROFILE, fetchProfile);
  yield takeEvery(UPDATE_PROFILE, updateProfile);
}

export default profilesSaga;
