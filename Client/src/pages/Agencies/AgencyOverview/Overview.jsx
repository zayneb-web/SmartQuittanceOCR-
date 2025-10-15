import PropTypes from "prop-types";
import { Card, CardBody, Col } from "reactstrap";

const Overview = ({ agency, company, getCompanyName }) => {
  const fullAddress = agency.address
    ? [
        agency.address.street,
        agency.address.city,
        agency.address.state,
        agency.address.country,
        agency.address.zipCode,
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
    <Col xl={12}>
      {/* Agency Information Card */}
      <Card className="mb-3" style={{ borderRadius: 12 }}>
        <CardBody>
          <h5 className="fw-bold mb-4">Agency Information</h5>
          <table className="w-100" style={{ borderCollapse: "collapse" }}>
            <tbody>
              <tr>
                <th className="py-2 text-start" style={{ width: "40%" }}>
                  Agency Name
                </th>
                <td className="py-2 text-end fw-semibold">{agency.name}</td>
              </tr>
              <tr>
                <th className="py-2 text-start">Agency Code</th>
                <td className="py-2 text-end fw-semibold">{agency.code}</td>
              </tr>
              <tr>
                <th className="py-2 text-start">Created At</th>
                <td className="py-2 text-end">
                  {formatDate(agency.createdAt)}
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
                    {agency.status || "N/A"}
                  </span>
                </td>
              </tr>
              <tr>
                <th className="py-2 text-start">Company</th>
                <td className="py-2 text-end fw-semibold">
                  {getCompanyName(agency, company)}
                </td>
              </tr>
            </tbody>
          </table>
        </CardBody>
      </Card>

      {/* Contact Information Card */}
      <Card className="mb-3" style={{ borderRadius: 12 }}>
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
                <div className="text-muted">
                  {agency.contact?.phone || "N/A"}
                </div>
              </div>
            </li>
            <li className="mb-3 d-flex align-items-center">
              <i
                className="mdi mdi-email-outline text-warning fs-4"
                style={{ minWidth: 28 }}
              ></i>
              <div className="ms-3">
                <div className="fw-semibold">Email</div>
                <div className="text-muted">
                  {agency.contact?.email || "N/A"}
                </div>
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
    </Col>
  );
};

Overview.propTypes = {
  agency: PropTypes.shape({
    _id: PropTypes.string,
    name: PropTypes.string.isRequired,
    code: PropTypes.string.isRequired,
    createdAt: PropTypes.string,
    status: PropTypes.string,
    contact: PropTypes.shape({
      email: PropTypes.string,
      phone: PropTypes.string,
    }),
    company: PropTypes.shape({
      nom: PropTypes.string,
    }),
    address: PropTypes.shape({
      street: PropTypes.string,
      city: PropTypes.string,
      state: PropTypes.string,
      country: PropTypes.string,
      zipCode: PropTypes.string,
    }),
  }).isRequired,
  company: PropTypes.object,
  getCompanyName: PropTypes.func.isRequired,
};

export default Overview;
