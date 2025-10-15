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

const initialState = {
  agencies: [],
  agencyDetail: null,
  error: {},
  loading: false,
};

const agencies = (state = initialState, action) => {
  switch (action.type) {
    case GET_AGENCIES:
      return {
        ...state,
        loading: true,
      };

    case GET_AGENCIES_SUCCESS:
      return {
        ...state,
        agencies: action.payload,
        loading: false,
      };

    case GET_AGENCIES_FAIL:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    case ADD_NEW_AGENCY:
      return {
        ...state,
        loading: true,
      };

    case ADD_AGENCY_SUCCESS:
      return {
        ...state,
        agencies: [...state.agencies, action.payload],
        loading: false,
      };

    case ADD_AGENCY_FAIL:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    case UPDATE_AGENCY:
      return {
        ...state,
        loading: true,
      };

    case UPDATE_AGENCY_SUCCESS:
      return {
        ...state,
        agencies: state.agencies.map((agency) =>
          agency.id === action.payload.id
            ? { ...agency, ...action.payload }
            : agency
        ),
        loading: false,
      };

    case UPDATE_AGENCY_FAIL:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    case DELETE_AGENCY:
      return {
        ...state,
        loading: true,
      };

    case DELETE_AGENCY_SUCCESS:
      return {
        ...state,
        agencies: state.agencies.filter(
          (agency) => agency.id !== action.payload
        ),
        loading: false,
      };

    case DELETE_AGENCY_FAIL:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    case GET_AGENCY_BY_ID:
      return {
        ...state,
        loading: true,
      };

    case GET_AGENCY_BY_ID_SUCCESS:
      return {
        ...state,
        agencyDetail: action.payload,
        loading: false,
      };

    case GET_AGENCY_BY_ID_FAIL:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    default:
      return state;
  }
};

export default agencies;
