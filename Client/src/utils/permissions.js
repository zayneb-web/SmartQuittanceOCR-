// Configuration des permissions par rôle
export const ROLE_PERMISSIONS = {
  // Super Admin Abshore - accès complet
  SUPER_ADMIN_ABSHORE: {
    dashboards: ["dashboard"],
    pages: [
      "dashboard",
      // Activities
      "activity",
      // Companies
      "companies-list",
      "companies-create",
      "companymanagers",
      // Agencies
      "adminagencies",
      "agencies",
      "agency-create",
      "agents",
      // Email
      "email-inbox",
      "email-read",
      "email-template-basic",
      "email-template-alert",
      "email-template-billing",
      // Ecommerce
      "licenses",
      "ecommerce-checkout",
      // Invoices
      "invoices-list",
      "invoices-detail",
      "agents",
      "agency-create",
      "adminagencies",
      //payment
      "payments",
      "mywallet",
      //quittance
      "quittance-list",
      "quittance-detail",
      "quittance-reglement",
    ],
    description: "Super Admin Abshore - Accès complet",
  },

  // Admin Abshore - accès au dashboard principal
  ADMIN_ABSHORE: {
    dashboards: ["dashboard"],
    pages: [
      "dashboard",
      // Activities
      "activity",
      // Companies
      "companies-list",
      "companies-create",
      "companymanagers",
      // Agencies
      "adminagencies",
      "agencies",
      "agency-create",
      "agents",
      // Email
      "email-inbox",
      "email-read",
      "email-template-basic",
      "email-template-alert",
      "email-template-billing",
      // Ecommerce
      "licenses",
      "ecommerce-checkout",
      // Invoices
      "invoices-list",
      "invoices-detail",
      "agents",
      "agency-create",
      "adminagencies",
      "payments",
      "mywallet",
      // Quittance
      "quittance-list",
      "quittance-detail",
      "quittance-edit",
      "quittance-reglement",
    ],
    description: "Admin Abshore - Accès au dashboard principal et gestion",
  },

  // Company Manager - accès au dashboard company manager
  COMPANY_MANAGER: {
    dashboards: ["companymanagersDashboard"],
    pages: [
      "companymanagersDashboard",
      // Companies
      "my-company",
      // Agencies
      "adminagencies",
      "agencies",
      "agency-create",
      // License
      "licenses",
      "create-license",
      "ecommerce-checkout",
      // Payment
      "payments",
      // Invoices
      "invoices-list",
      "invoices-detail",
      // Email
      "email-inbox",
      "email-read",
      "email-template-basic",
      "email-template-alert",
      "email-template-billing",
      // Quittance
      "import-quittance",
      "quittance-edit",
      "quittance-detail",
      "quittance-list",
      // Activities
      "my-activity",
      "agents",
      "agency-create",
      "adminagencies",
      "quittance-list",
      "quittance-reglement",
    ],
    description: "Company Manager - Accès au dashboard company manager",
  },

  // Finance Company Manager - accès au dashboard company manager
  FINANCE_COMPANY_MANAGER: {
    dashboards: ["companymanagersDashboard"],
    pages: [
      "companymanagersDashboard",
      // Companies
      "my-company",
      // Agencies
      "adminagencies",
      "agencies",
      "agency-create",
      // License
      "create-license",
      "licenses",
      "ecommerce-checkout",
      // Payment
      "payments",
      // Invoices
      "invoices-list",
      "invoices-detail",
      // Email
      "email-inbox",
      "email-read",
      "email-template-basic",
      "email-template-alert",
      "email-template-billing",
      // Quittance
      "import-quittance",
      "quittance-edit",
      // Activities
      "my-activity",
      "agents",
      "agency-create",
      "adminagencies",
      "quittance-list",
      "quittance-detail",
      "quittance-reglement",
    ],
    description: "Finance Company Manager - Accès au dashboard company manager",
  },

  // Admin Agency - accès au dashboard agent
  ADMIN_AGENCY: {
    dashboards: ["agent"],
    pages: [
      "agent",
      "adminagencies",
      "agencies",
      "agency-create",
      "agents",
      "agency-overview",
      "my-activity",
      "email-inbox",
      "email-read",
      "email-template-basic",
      "email-template-alert",
      "email-template-billing",
      "import-quittance",
      "quittance-list",
      "quittance-detail",
      "quittance-edit",
      "quittance-reglement",
    ],
    description: "Admin Agency - Accès au dashboard agent",
  },

  // Agent - accès au dashboard agent
  AGENT: {
    dashboards: ["agent"],
    pages: [
      "agent",
      "agents",
      "my-activity",
      "help-support",
      "reports",
      "upload-guide",
      "quittance-list",
      "quittance-detail",
      "quittance-edit",
      "quittance-reglement",
      "email-inbox",
      "email-read",
      "email-template-basic",
      "email-template-alert",
      "email-template-billing",
    ],
    description: "Agent - Accès au dashboard agent",
  },
};

// Fonction pour obtenir le rôle de l'utilisateur connecté
export const getUserRole = () => {
  try {
    const authUser = localStorage.getItem("authUser");
    if (authUser) {
      const userData = JSON.parse(authUser);
      return userData.role || null;
    }
    return null;
  } catch (error) {
    console.error("Erreur lors de la récupération du rôle utilisateur:", error);
    return null;
  }
};

// Fonction pour obtenir l'ID de la company de l'utilisateur
export const getUserCompanyId = () => {
  try {
    const authUser = localStorage.getItem("authUser");
    if (authUser) {
      const userData = JSON.parse(authUser);
      return userData.companyId || null;
    }
    return null;
  } catch (error) {
    console.error(
      "Erreur lors de la récupération de l'ID de la company:",
      error
    );
    return null;
  }
};

// Fonction pour vérifier si un utilisateur a accès à une page spécifique
export const hasPermission = (pagePath, userRole = null) => {
  if (!userRole) {
    userRole = getUserRole();
  }

  if (!userRole || !ROLE_PERMISSIONS[userRole]) {
    return false;
  }

  const permissions = ROLE_PERMISSIONS[userRole];

  // Si l'utilisateur a accès à toutes les pages
  if (permissions.pages.includes("*")) {
    return true;
  }

  // Vérifier si la page est dans la liste des pages autorisées
  return permissions.pages.includes(pagePath);
};

 export const hasPermissionWithCompany = (
  pagePath,
  userRole = null,
  userCompanyName = null
) => {
  if (!userRole) {
    userRole = getUserRole();
  }

  if (!userRole || !ROLE_PERMISSIONS[userRole]) {
    return false;
  }

  const permissions = ROLE_PERMISSIONS[userRole];

  // Si l'utilisateur a accès à toutes les pages
  if (permissions.pages.includes("*")) {
    return true;
  }

  // Vérifier si la page est dans la liste des pages autorisées
  const hasBasicPermission = permissions.pages.includes(pagePath);

  // Si c'est la page cogmpanies-list et que l'utilisateur est un company manager
  if (
    pagePath === "companies-list" &&
    (userRole === "COMPANY_MANAGER" || userRole === "FINANCE_COMPANY_MANAGER")
  ) {
    // Seuls les managers de la company "upcar" peuvent voir la liste des companies
    return userCompanyName && userCompanyName.toLowerCase() === "upcar";
  }

  return hasBasicPermission;
};

export const getDefaultDashboard = (userRole = null) => {
  if (!userRole) {
    userRole = getUserRole();
  }

  if (!userRole || !ROLE_PERMISSIONS[userRole]) {
    return "/dashboard"; // Dashboard par défaut
  }

  const permissions = ROLE_PERMISSIONS[userRole];

  // Retourner le premier dashboard disponible pour ce rôle
  if (permissions.dashboards && permissions.dashboards.length > 0) {
    return `/${permissions.dashboards[0]}`;
  }

  return "/dashboard";
};

// Fonction pour obtenir toutes les permissions d'un rôle
export const getRolePermissions = (userRole = null) => {
  if (!userRole) {
    userRole = getUserRole();
  }

  return ROLE_PERMISSIONS[userRole] || null;
};

// Fonction pour obtenir la description d'un rôle
export const getRoleDescription = (userRole = null) => {
  if (!userRole) {
    userRole = getUserRole();
  }

  const permissions = ROLE_PERMISSIONS[userRole];
  return permissions ? permissions.description : "Rôle inconnu";
};

export const getUserAgencyId = () => {
  try {
    const authUser = localStorage.getItem("authUser");
    if (authUser) {
      const userData = JSON.parse(authUser);

      // Try different possible property names for agency ID
      const agencyData =
        userData.agencyId || userData.agency || userData.agency_id;

      // If agencyData is an object, extract the _id
      if (agencyData && typeof agencyData === "object" && agencyData._id) {
        return agencyData._id;
      }

      // If agencyData is a string, return it directly
      if (agencyData && typeof agencyData === "string") {
        return agencyData;
      }

      return null;
    }
    return null;
  } catch (error) {
    console.error("Erreur lors de la récupération de l'ID de l'agence:", error);
    return null;
  }
};