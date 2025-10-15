import PropTypes from "prop-types";
import { Card, CardBody, Col } from "reactstrap";
import OverviewChart from "./overviewChart";

const Overview = ({ company }) => {
  const fullAddress = company.address
    ? [
        company.address.street,
        company.address.city,
        company.address.state,
        company.address.country,
        company.address.zipCode,
      ]
        .filter(Boolean)
        .join(", ")
    : "N/A";

  // Format date as DD/MM/YYYY
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-FR");
  };

  return (
    <Col xl={10}>
      {/* Company Information Card */}
      <Card className="mb-4" style={{ borderRadius: 12 }}>
        <CardBody>
          <h5 className="fw-bold mb-4">Company Information</h5>
          <table className="w-100" style={{ borderCollapse: "collapse" }}>
            <tbody>
              <tr>
                <th className="py-2 text-start" style={{ width: "40%" }}>
                  Company Name
                </th>
                <td className="py-2 text-end fw-semibold">{company.nom}</td>
              </tr>
              <tr>
                <th className="py-2 text-start">Created At</th>
                <td className="py-2 text-end">
                  {formatDate(company.createdAt)}
                </td>
              </tr>

              <tr>
                <th className="py-2 text-start">Status</th>
                <td className="py-2 text-end">
                  <span
                    className="badge"
                    style={{
                      background: "#e6f4ea",
                      color: "#34c38f",
                      fontWeight: 500,
                      fontSize: 13,
                    }}
                  >
                    {company.status || "N/A"}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </CardBody>
      </Card>

      {/* Contact Information Card */}
      <Card style={{ borderRadius: 12 }}>
        <CardBody>
          <h5 className="fw-bold mb-4">Contact Information</h5>
          <ul className="list-unstyled mb-4">
            <li className="mb-3 d-flex align-items-center">
              <i
                className="mdi mdi-phone-outline text-warning fs-4"
                style={{ minWidth: 28 }}
              ></i>
              <div className="ms-3">
                <div className="fw-semibold">Phone</div>
                <div className="text-muted">{company.telephone || "N/A"}</div>
              </div>
            </li>
            <li className="mb-3 d-flex align-items-center">
              <i
                className="mdi mdi-email-outline text-warning fs-4"
                style={{ minWidth: 28 }}
              ></i>
              <div className="ms-3">
                <div className="fw-semibold">Email</div>
                <div className="text-muted">{company.email || "N/A"}</div>
              </div>
            </li>
            <li className="mb-3 d-flex align-items-center">
              <i
                className="mdi mdi-web text-warning fs-4"
                style={{ minWidth: 28 }}
              ></i>
              <div className="ms-3">
                <div className="fw-semibold">Website</div>
                <div className="text-muted">{company.website || "N/A"}</div>
              </div>
            </li>
            <li className="mb-3 d-flex align-items-center">
              <i
                className="mdi mdi-map-marker-outline text-warning fs-4"
                style={{ minWidth: 28 }}
              ></i>
              <div className="ms-3">
                <div className="fw-semibold">Location</div>
                <div className="text-muted">{fullAddress}</div>
              </div>
            </li>
          </ul>
          {/* Buttons */}
          <div className="mb-2">
            <button
              className="btn w-100"
              style={{
                background: "#fff6ea",
                color: "#e6a23c",
                border: "none",
                fontWeight: "500",
              }}
            >
              Contact Us
            </button>
          </div>
        </CardBody>
      </Card>
      <Card>
        {" "}
        <OverviewChart dataColors='["--bs-primary"]' companyId={company._id} />
      </Card>
    </Col>
  );
};

Overview.propTypes = {
  company: PropTypes.shape({
    _id: PropTypes.string,
    nom: PropTypes.string.isRequired,
    createdAt: PropTypes.string,
    isActive: PropTypes.bool,
    status: PropTypes.string,
    email: PropTypes.string,
    telephone: PropTypes.string,
    website: PropTypes.string,
    address: PropTypes.shape({
      street: PropTypes.string,
      city: PropTypes.string,
      state: PropTypes.string,
      country: PropTypes.string,
      zipCode: PropTypes.string,
    }),
  }).isRequired,
};

export default Overview;
