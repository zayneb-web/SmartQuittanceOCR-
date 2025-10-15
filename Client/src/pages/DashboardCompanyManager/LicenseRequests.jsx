import { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  CardTitle,
  Table,
  Badge,
  UncontrolledTooltip,
} from "reactstrap";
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

const License = () => {
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLicenses = async () => {
      try {
        setLoading(true);

        // Fetch licenses data
        const response = await getAllLicenses();
        let licensesData = response.data || [];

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
            licensesData = response.data.filter((license) => {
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
          licensesData = response.data.filter(
            (license) =>
              license.mongo_agency_id === getUserInfo().agency.toString()
          );
        }

        setLicenses(licensesData);
        setLoading(false);

        // Debug: log the licenses data to see the structure
        console.log("Licenses data:", licensesData);
        console.log("First license example:", licensesData[0]);
      } catch (error) {
        console.error("Error fetching licenses:", error);
        setLoading(false);
      }
    };

    fetchLicenses();
  }, []);

  const getStatusBadge = (status) => {
    // Debug: log the actual status value
    console.log("License status:", status, "Type:", typeof status);

    // Normalize the status to lowercase for comparison
    const normalizedStatus = status ? status.toLowerCase().trim() : "";

    switch (normalizedStatus) {
      case "pending":
      case "en attente":
      case "waiting":
        return <Badge color="warning">Pending</Badge>;
      case "validated":
      case "approved":
      case "validé":
      case "approuvé":
      case "active":
        return <Badge color="success">Validated</Badge>;
      case "rejected":
      case "denied":
      case "refusé":
      case "rejeté":
        return <Badge color="danger">Rejected</Badge>;
      case "expired":
      case "expiré":
        return <Badge color="secondary">Expired</Badge>;
      case "processing":
      case "en cours":
        return <Badge color="info">Processing</Badge>;
      case "cancelled":
      case "annulé":
        return <Badge color="dark">Cancelled</Badge>;
      case "paid":
      case "payé":
        return <Badge color="success">Paid</Badge>;
      default:
        return <Badge color="secondary">Unknown ({status})</Badge>;
    }
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case "basic":
        return <Badge color="info">Basic</Badge>;
      case "professional":
        return <Badge color="primary">Professional</Badge>;
      case "enterprise":
        return <Badge color="success">Enterprise</Badge>;
      default:
        return <Badge color="secondary">{type}</Badge>;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "TND",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <Card>
        <CardBody>
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardBody>
        <CardTitle className="mb-4">
          <div className="d-flex justify-content-between align-items-center">
            <h4 className="card-title mb-0">
              <i className="bx bx-key me-2"></i>
              Licenses
            </h4>
            <Link to="/licenses" className="btn btn-sm btn-warning">
              View all
            </Link>
          </div>
        </CardTitle>

        <div className="table-responsive" style={{ height: "300px" }}>
          <Table className="table align-middle table-nowrap mb-0">
            <thead className="table-light">
              <tr>
                <th className="text-center">Type</th>
                <th className="text-center">Status</th>
                <th className="text-center">Amount</th>
                <th className="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {licenses.length > 0 ? (
                licenses.map((license) => (
                  <tr
                    key={license._id || license.id}
                    style={{ height: "80px" }}
                  >
                    <td className="text-center" style={{ fontSize: "16px" }}>
                      {getTypeBadge(
                        license.type || license.licenseType || "Basic"
                      )}
                    </td>
                    <td className="text-center" style={{ fontSize: "16px" }}>
                      {getStatusBadge(license.status || "pending")}
                    </td>
                    <td className="text-center">
                      <span className="fw-bold">
                        {formatCurrency(license.price || license.amount || 0)}
                      </span>
                    </td>
                    <td className="text-center">
                      <Link
                        to={`/license-requests/${license._id || license.id}`}
                        className="text-success"
                        id={`exporttooltip-${license._id || license.id}`}
                        style={{ fontSize: "16px", textDecoration: "none" }}
                      >
                        📄
                      </Link>
                      <UncontrolledTooltip
                        placement="bottom"
                        target={`exporttooltip-${license._id || license.id}`}
                        transition={{ timeout: 150 }}
                      >
                        Export Invoice
                      </UncontrolledTooltip>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center text-muted">
                    No license requests found for your account.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </CardBody>
    </Card>
  );
};

export default License;
