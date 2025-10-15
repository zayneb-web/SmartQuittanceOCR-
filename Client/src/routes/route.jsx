import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getDefaultDashboard } from "../utils/permissions";

const Authmiddleware = (props) => {
  const location = useLocation();

  if (!localStorage.getItem("authUser")) {
    return <Navigate to={{ pathname: "/login", state: { from: location } }} />;
  }

  // Si on est sur la route racine, rediriger vers le dashboard approprié
  if (location.pathname === "/") {
    const defaultDashboard = getDefaultDashboard();
    return <Navigate to={defaultDashboard} replace />;
  }

  return <React.Fragment>{props.children}</React.Fragment>;
};

export default Authmiddleware;
