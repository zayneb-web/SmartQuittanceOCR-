const SimpleDebug = () => {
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

  return (
    <div
      style={{
        position: "fixed",
        top: "10px",
        right: "10px",
        backgroundColor: "rgba(0,0,0,0.8)",
        color: "white",
        padding: "10px",
        borderRadius: "5px",
        fontSize: "12px",
        zIndex: 9999,
        maxWidth: "300px",
      }}
    >
      <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
        🔍 DEBUG INFO
      </div>
      <div>Role: {userRole}</div>
      <div>
        Company: {companyInfo?.nom || companyInfo?.name || "No company"}
      </div>
      <div>Agency: {agencyInfo?.nom || agencyInfo?.name || "No agency"}</div>
      <div>Company ID: {companyInfo?._id || "No ID"}</div>
      <div>Agency ID: {agencyInfo?._id || "No ID"}</div>
      <div style={{ marginTop: "5px", fontSize: "10px", opacity: 0.8 }}>
        Check console for more details
      </div>
    </div>
  );
};

export default SimpleDebug;
