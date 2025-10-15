import CompanyLogo from "./CompanyLogo";

const LogoTest = () => {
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

  const userInfo = getUserInfo();
  const userRole = userInfo?.role || "No role";
  const companyInfo = userInfo?.company || null;
  const agencyInfo = userInfo?.agency || null;

  // Debug: Log all user info
  console.log("=== LOGO DEBUG INFO ===");
  console.log("User Info:", userInfo);
  console.log("User Role:", userRole);
  console.log("Company Info:", companyInfo);
  console.log("Agency Info:", agencyInfo);
  console.log("Company Name:", companyInfo?.name);
  console.log("Agency Name:", agencyInfo?.name);
  console.log("=========================");

  return (
    <div
      style={{
        padding: "20px",
        border: "1px solid #ddd",
        margin: "10px",
        backgroundColor: "#f8f9fa",
      }}
    >
      <h4>🔍 Logo Debug Component</h4>
      <div style={{ marginBottom: "20px" }}>
        <strong>Current User Info:</strong>
        <ul style={{ fontSize: "14px" }}>
          <li>
            <strong>Role:</strong> {userRole}
          </li>
          <li>
            <strong>Company:</strong>{" "}
            {companyInfo ? JSON.stringify(companyInfo) : "No company"}
          </li>
          <li>
            <strong>Agency:</strong>{" "}
            {agencyInfo ? JSON.stringify(agencyInfo) : "No agency"}
          </li>
          <li>
            <strong>Company Name:</strong>{" "}
            {companyInfo?.nom || companyInfo?.name || "No company name"}
          </li>
          <li>
            <strong>Agency Name:</strong>{" "}
            {agencyInfo?.nom || agencyInfo?.name || "No agency name"}
          </li>
        </ul>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <strong>Current Logo:</strong>
        <div
          style={{
            marginTop: "10px",
            padding: "10px",
            backgroundColor: "white",
            border: "1px solid #ddd",
          }}
        >
          <CompanyLogo height={60} alt="Test Company Logo" />
        </div>
      </div>

      <div
        style={{
          fontSize: "12px",
          color: "#666",
          backgroundColor: "white",
          padding: "10px",
          border: "1px solid #ddd",
        }}
      >
        <p>
          <strong>Debug Info:</strong>
        </p>
        <ul>
          <li>
            Expected: If company name contains &quot;upcar&quot; → UPCAR logo
          </li>
          <li>
            Expected: If company name contains &quot;maghrebia&quot; → Maghrebia
            logo
          </li>
          <li>
            Expected: If company name contains &quot;zitouna&quot; → Zitouna
            logo
          </li>
          <li>
            Expected: If company name contains &quot;star&quot; → Star logo
          </li>
          <li>
            Expected: If company name contains &quot;carte&quot; → Carte logo
          </li>
          <li>
            Expected: If company name contains &quot;el amana&quot; → El Amana
            logo
          </li>
          <li>Default: If no match → Abshore logo</li>
        </ul>
        <p>
          <strong>Current Detection:</strong>
        </p>
        <ul>
          <li>Company Name: &quot;{companyInfo?.name || "N/A"}&quot;</li>
          <li>
            Lowercase: &quot;{companyInfo?.name?.toLowerCase() || "N/A"}&quot;
          </li>
          <li>
            Contains &quot;upcar&quot;:{" "}
            {companyInfo?.name?.toLowerCase().includes("upcar") ? "YES" : "NO"}
          </li>
        </ul>
      </div>
    </div>
  );
};

export default LogoTest;
