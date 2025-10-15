import { call, put, takeEvery } from "redux-saga/effects";

import {
  GET_AGENCIES,
  ADD_NEW_AGENCY,
  UPDATE_AGENCY,
  DELETE_AGENCY,
} from "./actionTypes";

import {
  getAgenciesSuccess,
  getAgenciesFail,
  addAgencySuccess,
  addAgencyFail,
  updateAgencySuccess,
  updateAgencyFail,
  deleteAgencySuccess,
  deleteAgencyFail,
} from "./actions";

import { getAgencies as getAgenciesApi } from "../../api/management";

function* fetchAgencies() {
  try {
    const response = yield call(getAgenciesApi);
    yield put(getAgenciesSuccess(response.data));
  } catch (error) {
    yield put(getAgenciesFail(error));
  }
}

function* onAddNewAgency({ payload: agency }) {
  try {
    // Add API call here when available
    yield put(addAgencySuccess(agency));
  } catch (error) {
    yield put(addAgencyFail(error));
  }
}

function* onUpdateAgency({ payload: agency }) {
  try {
    // Add API call here when available
    yield put(updateAgencySuccess(agency));
  } catch (error) {
    yield put(updateAgencyFail(error));
  }
}

function* onDeleteAgency({ payload: agency }) {
  try {
    // Add API call here when available
    yield put(deleteAgencySuccess(agency));
  } catch (error) {
    yield put(deleteAgencyFail(error));
  }
}

function* agenciesSaga() {
  yield takeEvery(GET_AGENCIES, fetchAgencies);
  yield takeEvery(ADD_NEW_AGENCY, onAddNewAgency);
  yield takeEvery(UPDATE_AGENCY, onUpdateAgency);
  yield takeEvery(DELETE_AGENCY, onDeleteAgency);
}

export default agenciesSaga;
