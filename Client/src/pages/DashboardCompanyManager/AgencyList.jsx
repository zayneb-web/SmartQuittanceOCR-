import { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  CardTitle,
  Table,
  UncontrolledTooltip,
} from "reactstrap";
import { Link } from "react-router-dom";
import {
  getAgencies,
  getAdminAgencyById,
  getAdminAgencies,
} from "../../api/management";

// Helper function to fetch admin agency data
const fetchAdminAgency = async (adminAgencyId) => {
  try {
    const response = await getAdminAgencyById(adminAgencyId);
    return response.data;
  } catch (error) {
    console.error("Error fetching admin agency:", error);
    return null;
  }
};

const AgencyList = () => {
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAgencies = async () => {
      try {
        setLoading(true);

        let adminAgenciesResponse = null;

        // Fetch admin agencies
        try {
          adminAgenciesResponse = await getAdminAgencies();
          console.log("Admin agencies response:", adminAgenciesResponse);
        } catch (error) {
          console.error("Error fetching admin agencies:", error);
        }

        // Fetch agencies data
        const agenciesResponse = await getAgencies();
        const agenciesData = agenciesResponse.data || [];

        // Map agencies with admin agency info
        const agenciesWithStats = await Promise.all(
          agenciesData.map(async (agency) => {
            let adminAgencyData = null;

            // If the agency has an adminAgency ID, try to fetch it
            if (agency.adminAgency) {
              adminAgencyData = await fetchAdminAgency(agency.adminAgency);
            }

            // Don't use fallback - show "No Admin Assigned" if not found
            // This will display correctly in the UI

            const result = {
              id: agency._id,
              name: typeof agency.name === "string" ? agency.name : "N/A",
              code: typeof agency.code === "string" ? agency.code : "N/A",
              address: agency.address || {},
              contact: agency.contact || {},
              company: agency.company || {},
              status:
                typeof agency.status === "string" ? agency.status : "PENDING",
              adminAgencyId: agency.adminAgency,
              adminAgency: adminAgencyData,
              companyName:
                typeof agency.company === "object" && agency.company?.nom
                  ? String(agency.company.nom)
                  : "N/A",
              quittances:
                typeof agency.quittances === "number" ? agency.quittances : 0,
            };

            return result;
          })
        );

        setAgencies(agenciesWithStats);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching agencies:", error);
        setLoading(false);
      }
    };

    fetchAgencies();
  }, []);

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
              <i className="bx bx-building me-2"></i>
              Agencies List
            </h4>
            <Link to="/agencies" className="btn btn-sm btn-primary">
              View all
            </Link>
          </div>
        </CardTitle>

        <div className="table-responsive" style={{ height: "300px" }}>
          <Table className="table align-middle table-nowrap mb-0">
            <thead className="table-light">
              <tr>
                <th className="text-center">Agency</th>
                <th className="text-center">Admin Agency</th>
                <th className="text-center">Company</th>
                <th className="text-center">Quittance</th>
                <th className="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(agencies)
                ? agencies
                    .slice(0, 3)
                    .map((agency) => {
                      // Safety check to ensure agency is an object
                      if (!agency || typeof agency !== "object") {
                        console.warn("Invalid agency data:", agency);
                        return null;
                      }
                      return (
                        <tr
                          key={agency.id || Math.random()}
                          style={{ height: "80px" }}
                        >
                          <td className="text-center">
                            <div>
                              <h6 className="mb-0">
                                {(() => {
                                  try {
                                    if (typeof agency.name === "string") {
                                      return agency.name;
                                    }
                                    return "N/A";
                                  } catch (error) {
                                    console.error(
                                      "Error rendering agency name:",
                                      error
                                    );
                                    return "N/A";
                                  }
                                })()}
                              </h6>
                              <small className="text-muted">
                                {(() => {
                                  try {
                                    if (
                                      typeof agency.contact === "object" &&
                                      agency.contact?.email
                                    ) {
                                      return agency.contact.email;
                                    }
                                    return "N/A";
                                  } catch (error) {
                                    console.error(
                                      "Error rendering contact email:",
                                      error
                                    );
                                    return "N/A";
                                  }
                                })()}
                              </small>
                            </div>
                          </td>
                          <td className="text-center">
                            <div className="d-flex align-items-center justify-content-center">
                              {agency.adminAgency ? (
                                <>
                                  <div className="avatar-sm me-2">
                                    {typeof agency.adminAgency === "object" &&
                                    agency.adminAgency?.photo ? (
                                      <img
                                        src={agency.adminAgency.photo}
                                        alt="Admin Agency"
                                        className="rounded-circle"
                                        width="35"
                                        height="35"
                                      />
                                    ) : (
                                      <span className="avatar-title bg-soft-primary rounded">
                                        {typeof agency.adminAgency ===
                                          "object" &&
                                        agency.adminAgency?.fullName
                                          ? agency.adminAgency.fullName.charAt(
                                              0
                                            )
                                          : "A"}
                                      </span>
                                    )}
                                  </div>
                                  <div>
                                    <h6 className="mb-0">
                                      {(() => {
                                        try {
                                          if (
                                            typeof agency.adminAgency ===
                                              "object" &&
                                            agency.adminAgency?.fullName
                                          ) {
                                            return agency.adminAgency.fullName;
                                          }
                                          return "N/A";
                                        } catch (error) {
                                          console.error(
                                            "Error rendering admin agency fullName:",
                                            error
                                          );
                                          return "N/A";
                                        }
                                      })()}
                                    </h6>
                                    <small className="text-muted">
                                      {(() => {
                                        try {
                                          if (
                                            typeof agency.adminAgency ===
                                              "object" &&
                                            agency.adminAgency?.email
                                          ) {
                                            return agency.adminAgency.email;
                                          }
                                          return "N/A";
                                        } catch (error) {
                                          console.error(
                                            "Error rendering admin agency email:",
                                            error
                                          );
                                          return "N/A";
                                        }
                                      })()}
                                    </small>
                                  </div>
                                </>
                              ) : (
                                <div className="text-center">
                                  <div className="avatar-sm me-2">
                                    <span
                                      className="avatar-title bg-soft-warning rounded"
                                      id={`admin-warning-${agency.id}`}
                                    >
                                      <i className="mdi mdi-alert"></i>
                                    </span>
                                  </div>
                                  <div>
                                    <h6 className="mb-0 text-warning">
                                      No Admin Assigned
                                    </h6>
                                    <small className="text-muted">
                                      ID:{" "}
                                      {(() => {
                                        try {
                                          if (
                                            typeof agency.adminAgencyId ===
                                              "string" ||
                                            typeof agency.adminAgencyId ===
                                              "number"
                                          ) {
                                            return String(agency.adminAgencyId);
                                          }
                                          return "N/A";
                                        } catch (error) {
                                          console.error(
                                            "Error rendering adminAgencyId:",
                                            error
                                          );
                                          return "N/A";
                                        }
                                      })()}
                                    </small>
                                  </div>
                                  <UncontrolledTooltip
                                    placement="top"
                                    target={`admin-warning-${(() => {
                                      try {
                                        if (
                                          typeof agency.id === "string" ||
                                          typeof agency.id === "number"
                                        ) {
                                          return String(agency.id);
                                        }
                                        return "unknown";
                                      } catch (error) {
                                        console.error(
                                          "Error rendering agency.id in admin-warning tooltip:",
                                          error
                                        );
                                        return "unknown";
                                      }
                                    })()}`}
                                  >
                                    Admin agency with ID{" "}
                                    {(() => {
                                      try {
                                        if (
                                          typeof agency.adminAgencyId ===
                                            "string" ||
                                          typeof agency.adminAgencyId ===
                                            "number"
                                        ) {
                                          return String(agency.adminAgencyId);
                                        }
                                        return "N/A";
                                      } catch (error) {
                                        console.error(
                                          "Error rendering adminAgencyId in tooltip:",
                                          error
                                        );
                                        return "N/A";
                                      }
                                    })()}{" "}
                                    not found in database
                                  </UncontrolledTooltip>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="text-center">
                            <span className="fw-bold text-primary">
                              {(() => {
                                try {
                                  if (typeof agency.companyName === "string") {
                                    return agency.companyName;
                                  }
                                  return "N/A";
                                } catch (error) {
                                  console.error(
                                    "Error rendering company name:",
                                    error
                                  );
                                  return "N/A";
                                }
                              })()}
                            </span>
                          </td>
                          <td className="text-center">
                            <span className="fw-bold">
                              {(() => {
                                try {
                                  if (typeof agency.quittances === "number") {
                                    return agency.quittances;
                                  }
                                  return 0;
                                } catch (error) {
                                  console.error(
                                    "Error rendering quittances:",
                                    error
                                  );
                                  return 0;
                                }
                              })()}
                            </span>
                          </td>
                          <td className="text-center">
                            <Link
                              to={`/agency-overview/${(() => {
                                try {
                                  if (
                                    typeof agency.id === "string" ||
                                    typeof agency.id === "number"
                                  ) {
                                    return String(agency.id);
                                  }
                                  return "unknown";
                                } catch (error) {
                                  console.error(
                                    "Error rendering agency.id in Link:",
                                    error
                                  );
                                  return "unknown";
                                }
                              })()}`}
                              className="text-primary"
                              id={`viewtooltip-${(() => {
                                try {
                                  if (
                                    typeof agency.id === "string" ||
                                    typeof agency.id === "number"
                                  ) {
                                    return String(agency.id);
                                  }
                                  return "unknown";
                                } catch (error) {
                                  console.error(
                                    "Error rendering agency.id in tooltip ID:",
                                    error
                                  );
                                  return "unknown";
                                }
                              })()}`}
                              style={{
                                fontSize: "16px",
                                textDecoration: "none",
                              }}
                            >
                              👁️
                            </Link>
                            <UncontrolledTooltip
                              placement="bottom"
                              target={`viewtooltip-${(() => {
                                try {
                                  if (
                                    typeof agency.id === "string" ||
                                    typeof agency.id === "number"
                                  ) {
                                    return String(agency.id);
                                  }
                                  return "unknown";
                                } catch (error) {
                                  console.error(
                                    "Error rendering agency.id in tooltip target:",
                                    error
                                  );
                                  return "unknown";
                                }
                              })()}`}
                            >
                              View Agency
                            </UncontrolledTooltip>
                          </td>
                        </tr>
                      );
                    })
                    .filter(Boolean)
                : []}
            </tbody>
          </Table>
        </div>
      </CardBody>
    </Card>
  );
};

export default AgencyList;
