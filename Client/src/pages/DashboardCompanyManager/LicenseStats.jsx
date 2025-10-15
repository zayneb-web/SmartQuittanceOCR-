import { useState, useEffect } from "react";
import { Card, CardBody, Badge } from "reactstrap";
import { Link } from "react-router-dom";
import { getAllLicenses } from "../../services/licenseService";
import { getUserRole } from "../../utils/permissions";

// Helper function to get user info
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

const LicenseStats = () => {
  const [stats, setStats] = useState({
    pending: 0,
    validated: 0,
    rejected: 0,
    expired: 0,
    loading: true,
  });

  useEffect(() => {
    const fetchLicenseStats = async () => {
      try {
        setStats((prev) => ({ ...prev, loading: true }));

        // Fetch licenses data
        const response = await getAllLicenses();
        let licenses = response.data || [];

        // Frontend filtering based on user role and company/agency
        const userRole = getUserRole();
        const userInfo = getUserInfo();
        const userCompany = userInfo?.company;

        if (
          ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(userRole) &&
          userCompany
        ) {
          // Extract company ID properly
          let companyId;
          if (typeof userCompany === "string") {
            companyId = userCompany;
          } else if (userCompany.$oid) {
            companyId = userCompany.$oid;
          } else if (userCompany._id) {
            companyId = userCompany._id;
          } else if (userCompany.id) {
            companyId = userCompany.id;
          } else {
            console.warn(
              "Unable to extract company ID for filtering:",
              userCompany
            );
            companyId = null;
          }

          if (companyId) {
            // Try different possible field names for company ID
            licenses = response.data.filter((license) => {
              // Check multiple possible field names
              const possibleCompanyIdFields = [
                "mongo_company_id",
                "company_id",
                "companyId",
                "company",
                "mongo_company",
                "user_company_id",
              ];

              for (const field of possibleCompanyIdFields) {
                if (
                  license[field] &&
                  license[field].toString() === companyId.toString()
                ) {
                  return true;
                }
              }

              // Also check if company email matches (as a fallback)
              if (
                license.company_email &&
                userCompany.email &&
                license.company_email === userCompany.email
              ) {
                return true;
              }

              return false;
            });
          }
        } else if (userRole === "ADMIN_AGENCY" && getUserInfo()?.agency) {
          licenses = response.data.filter(
            (license) =>
              license.mongo_agency_id === getUserInfo().agency.toString()
          );
        }

        // Calculate statistics by status
        const pending = licenses.filter(
          (license) => license.status === "pending"
        ).length;
        const validated = licenses.filter(
          (license) =>
            license.status === "validated" ||
            license.status === "approved" ||
            license.status === "paid"
        ).length;
        const rejected = licenses.filter(
          (license) =>
            license.status === "rejected" || license.status === "denied"
        ).length;
        const expired = licenses.filter(
          (license) => license.status === "expired"
        ).length;

        setStats({
          pending,
          validated,
          rejected,
          expired,
          loading: false,
        });
      } catch (error) {
        console.error("Error fetching license stats:", error);
        setStats((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchLicenseStats();
  }, []);

  return (
    <Card className="mini-stats-wid" style={{ height: "90%" }}>
      <CardBody className="d-flex flex-column h-100">
        <div className="d-flex align-items-start flex-grow-1">
          <div className="flex-grow-1">
            <h4 className="mb-2">
              {stats.loading ? (
                <span className="text-muted">Loading...</span>
              ) : (
                <Badge color="warning" className="font-size-16">
                  {stats.pending}
                </Badge>
              )}
            </h4>
            <p className="text-muted mb-0">Pending Licenses</p>
            <div className="mt-3">
              <div className="d-flex justify-content-between">
                <span className="text-success">
                  <i className="bx bx-check-circle me-1"></i>
                  {stats.validated} Validated
                </span>
                <span className="text-danger">
                  <i className="bx bx-x-circle me-1"></i>
                  {stats.rejected} Rejected
                </span>
              </div>
            </div>
          </div>
          <div className="avatar-sm rounded-circle bg-warning align-self-start mini-stat-icon">
            <span className="avatar-title rounded-circle bg-warning">
              <i className="bx bx-id-card font-size-24"></i>
            </span>
          </div>
        </div>
        <div className="mt-3">
          <Link to="/licenses" className="btn btn-sm btn-outline-warning">
            Manage licenses
          </Link>
        </div>
      </CardBody>
    </Card>
  );
};

export default LicenseStats;
