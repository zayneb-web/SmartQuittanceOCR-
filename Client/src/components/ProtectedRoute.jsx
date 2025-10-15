import { Navigate, useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import { hasPermission, getDefaultDashboard } from "../utils/permissions";

const ProtectedRoute = ({ children, requiredPermission = null }) => {
  const location = useLocation();

  // Vérifier si l'utilisateur est authentifié
  const token = localStorage.getItem("token");
  const authUser = localStorage.getItem("authUser");

  if (!token || !authUser) {
    console.log("No token or authUser found, redirecting to login");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Vérifier si les données utilisateur sont valides
  let userData;
  try {
    userData = JSON.parse(authUser);
    if (!userData || !userData.role) {
      console.log("Invalid user data, redirecting to login");
      localStorage.removeItem("token");
      localStorage.removeItem("authUser");
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
  } catch {
    console.log("Error parsing user data, redirecting to login");
    localStorage.removeItem("token");
    localStorage.removeItem("authUser");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userRole = userData.role;

  // Si une permission spécifique est requise, vérifier
  if (requiredPermission && !hasPermission(requiredPermission, userRole)) {
    console.log(`User doesn't have permission for ${requiredPermission}`);
    // Rediriger vers le dashboard par défaut de l'utilisateur
    const defaultDashboard = getDefaultDashboard(userRole);
    return <Navigate to={defaultDashboard} replace />;
  }

  // Si on est sur la route racine, rediriger vers le dashboard approprié
  if (location.pathname === "/") {
    const defaultDashboard = getDefaultDashboard(userRole);
    return <Navigate to={defaultDashboard} replace />;
  }

  // Si on est sur /dashboard, rediriger vers le dashboard approprié selon le rôle
  if (location.pathname === "/dashboard") {
    const defaultDashboard = getDefaultDashboard(userRole);
    // Si le dashboard par défaut n'est pas /dashboard, rediriger
    if (defaultDashboard !== "/dashboard") {
      return <Navigate to={defaultDashboard} replace />;
    }
  }

  // Si on est sur /companymanagersDashboard, vérifier si l'utilisateur a accès
  if (location.pathname === "/companymanagersDashboard") {
    if (!hasPermission("companymanagersDashboard", userRole)) {
      const defaultDashboard = getDefaultDashboard(userRole);
      return <Navigate to={defaultDashboard} replace />;
    }
  }

  // Si on est sur /agent, vérifier si l'utilisateur a accès
  if (location.pathname === "/agent") {
    if (!hasPermission("agent", userRole)) {
      const defaultDashboard = getDefaultDashboard(userRole);
      return <Navigate to={defaultDashboard} replace />;
    }
  }

  return <>{children}</>;
};

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  requiredPermission: PropTypes.string,
};

ProtectedRoute.defaultProps = {
  requiredPermission: null,
};

export default ProtectedRoute;
