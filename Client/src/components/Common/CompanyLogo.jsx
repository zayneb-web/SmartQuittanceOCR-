import PropTypes from "prop-types";

// Import all company logos
import abshoreLogo from "../../assets/images/company-logos/abshore.png";
import upcarLogo from "../../assets/images/company-logos/unnamed.png";
import maghrebiaLogo from "../../assets/images/company-logos/téléchargement.jpeg";
import zitounaLogo from "../../assets/images/company-logos/logo_ZT_.png";
import starLogo from "../../assets/images/company-logos/Star-assurance.png";
import carteLogo from "../../assets/images/company-logos/new logo.png";
import elAmanaLogo from "../../assets/images/company-logos/images (3).png";

// Import company configuration
import { getCompanyLogo } from "../../utils/companyConfig";

// Logo mapping
const LOGO_MAPPING = {
  "abshore.png": abshoreLogo,
  "unnamed.png": upcarLogo,
  "images (3).png": maghrebiaLogo,
  "logo_ZT_.png": zitounaLogo,
  "Star-assurance.png": starLogo,
  "new logo.png": carteLogo,
  "téléchargement.jpeg": elAmanaLogo,
};

// Helper function to get user info from localStorage
const getUserInfo = () => {
  try {
    const authUser = localStorage.getItem("authUser");
    if (authUser) {
      return JSON.parse(authUser);
    }
    return null;
  } catch (error) {
    console.error("Error getting user info:", error);
    return null;
  }
};

// Helper function to get user role
const getUserRole = () => {
  const userInfo = getUserInfo();
  return userInfo?.role || null;
};

// Helper function to get company info
const getCompanyInfo = () => {
  const userInfo = getUserInfo();
  return userInfo?.company || null;
};

// Helper function to get agency info
const getAgencyInfo = () => {
  const userInfo = getUserInfo();
  return userInfo?.agency || null;
};

const CompanyLogo = ({ height = 40, className = "", alt = "Company Logo" }) => {
  const userRole = getUserRole();
  const companyInfo = getCompanyInfo();
  const agencyInfo = getAgencyInfo();

  // Function to determine which logo to show based on user role and company/agency
  const getLogoSource = () => {
    console.log("DEBUG CompanyLogo - userRole:", userRole);
    console.log("DEBUG CompanyLogo - companyInfo:", companyInfo);
    console.log("DEBUG CompanyLogo - agencyInfo:", agencyInfo);

    // Super Admin and Admin Abshore always see Abshore logo
    if (userRole === "SUPER_ADMIN_ABSHORE" || userRole === "ADMIN_ABSHORE") {
      return abshoreLogo;
    }

    let companyName = "";

    // Company managers and finance managers - check their company
    if (
      userRole === "COMPANY_MANAGER" ||
      userRole === "FINANCE_COMPANY_MANAGER"
    ) {
      if (companyInfo) {
        companyName = companyInfo.nom || companyInfo.name || "";
        console.log(
          "DEBUG CompanyLogo - Company Manager companyName:",
          companyName
        );
      }
    }

    // Agency admins and agents - check their agency
    if (userRole === "ADMIN_AGENCY" || userRole === "AGENT") {
      if (agencyInfo) {
        companyName = agencyInfo.nom || agencyInfo.name || "";
        console.log("DEBUG CompanyLogo - Agency companyName:", companyName);
      }
    }

    // Use the centralized configuration to get the logo
    const logoFileName = getCompanyLogo(companyName);
    console.log("DEBUG CompanyLogo - logoFileName:", logoFileName);
    return LOGO_MAPPING[logoFileName] || abshoreLogo;
  };

  const logoSrc = getLogoSource();

  // Check if this is Maghrebia logo to make it bigger
  const isMaghrebia = () => {
    const companyName =
      companyInfo?.nom ||
      companyInfo?.name ||
      agencyInfo?.nom ||
      agencyInfo?.name ||
      "";
    return companyName.toLowerCase().includes("maghrebia");
  };

  // Calculate height - make Maghrebia logo bigger
  const logoHeight = isMaghrebia() ? height * 2.0 : height;

  return (
    <img
      src={logoSrc}
      alt={alt}
      height={logoHeight}
      className={className}
      style={{ objectFit: "contain" }}
    />
  );
};

CompanyLogo.propTypes = {
  height: PropTypes.number,
  className: PropTypes.string,
  alt: PropTypes.string,
};

export default CompanyLogo;
