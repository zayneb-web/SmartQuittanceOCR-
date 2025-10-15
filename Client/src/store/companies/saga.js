import { call, put, takeEvery } from "redux-saga/effects";

// Crypto Redux States
import {
  GET_COMPANIES,
  GET_COMPANY_DETAIL,
  DELETE_COMPANY,
  UPDATE_COMPANY,
} from "./actionTypes";
import {
  getCompaniesSuccess,
  getCompaniesFail,
  getCompanyDetailSuccess,
  getCompanyDetailFail,
  updateCompanySuccess,
  updateCompanyFail,
  deleteCompanySuccess,
  deleteCompanyFail,
} from "./actions";

//Include Both Helper File with needed methods
import {
  getCompanies,
  updateCompany,
  deleteCompany,
} from "../../helpers/fakebackend_helper";
import { getCompanyById } from "../../api/management";

function* fetchCompanies() {
  try {
    const response = yield call(getCompanies);
    yield put(getCompaniesSuccess(response));
  } catch (error) {
    yield put(getCompaniesFail(error));
  }
}

function* fetchCompanyDetail({ companyId }) {
  try {
    const response = yield call(getCompanyById, companyId);
    yield put(getCompanyDetailSuccess(response.data.company));
  } catch (error) {
    yield put(
      getCompanyDetailFail(error.response?.data?.message || error.message)
    );
  }
}

function* onUpdateCompany({ payload: company }) {
  try {
    const response = yield call(updateCompany, company);
    yield put(updateCompanySuccess(response));
  } catch (error) {
    yield put(updateCompanyFail(error));
  }
}

function* onDeleteCompany({ payload: id }) {
  try {
    const response = yield call(deleteCompany, id);
    yield put(deleteCompanySuccess(response));
    // Rafraîchir la liste des companies après la suppression
    yield put(getCompanies());
  } catch (error) {
    yield put(deleteCompanyFail(error));
  }
}

function* companiesSaga() {
  yield takeEvery(GET_COMPANIES, fetchCompanies);
  yield takeEvery(GET_COMPANY_DETAIL, fetchCompanyDetail);
  yield takeEvery(UPDATE_COMPANY, onUpdateCompany);
  yield takeEvery(DELETE_COMPANY, onDeleteCompany);
}

export default companiesSaga;
