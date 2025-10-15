import {
  GET_COMPANIES,
  GET_COMPANIES_SUCCESS,
  GET_COMPANIES_FAIL,
  GET_COMPANY_DETAIL_FAIL,
  GET_COMPANY_DETAIL_SUCCESS,
  UPDATE_COMPANY_SUCCESS,
  UPDATE_COMPANY_FAIL,
  DELETE_COMPANY_SUCCESS,
  DELETE_COMPANY_FAIL,
  ADD_COMPANY,
  ADD_COMPANY_SUCCESS,
  ADD_COMPANY_FAIL,
} from "./actionTypes";

const INIT_STATE = {
  companies: [],
  companyDetail: {},
  error: null,
  loading: false,
};

const companiesManagersReducer = (state = INIT_STATE, action) => {
  switch (action.type) {
    case GET_COMPANIES:
      return {
        ...state,
        loading: true,
        error: null,
      };
    case GET_COMPANIES_SUCCESS:
      return {
        ...state,
        loading: false,
        companies: action.payload,
        error: null,
      };
    case GET_COMPANIES_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };
    case GET_COMPANY_DETAIL_SUCCESS:
      return {
        ...state,
        companyDetail: action.payload,
      };
    case UPDATE_COMPANY_SUCCESS:
      return {
        ...state,
        companies: state.companies.map((company) =>
          company.id.toString() === action.payload.id.toString()
            ? { company, ...action.payload }
            : company
        ),
        error: null,
      };
    case UPDATE_COMPANY_FAIL:
      return {
        ...state,
        error: action.payload,
      };
    case DELETE_COMPANY_SUCCESS:
      return {
        ...state,
        companies: state.companies.filter(
          (company) =>
            company._id && company._id.toString() !== action.payload.toString()
        ),
      };
    case DELETE_COMPANY_FAIL:
      return {
        ...state,
        error: action.payload,
      };
    case GET_COMPANY_DETAIL_FAIL:
      return {
        ...state,
        error: action.payload,
      };
    case ADD_COMPANY:
      return {
        ...state,
        loading: true,
        error: null,
      };
    case ADD_COMPANY_SUCCESS:
      return {
        ...state,
        loading: false,
        companies: [...state.companies, action.payload],
        error: null,
      };
    case ADD_COMPANY_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };
    default:
      return state;
  }
};

export default companiesManagersReducer;
