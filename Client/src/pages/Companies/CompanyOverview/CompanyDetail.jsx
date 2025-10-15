import PropTypes from "prop-types";
import { Card, CardBody, Row } from "reactstrap";
import TeamMembers from "./teamMembers";
import AgenciesofCompany from "./AgenciesofCompany";

const CompanyDetail = ({ company }) => {
  console.log("CompanyDetail - received company:", company);
  console.log("CompanyDetail - company agencies:", company.agencies);

  // Use agencies directly from company prop (processed in companies-overview.jsx)
  const companyAgencies = company.agencies || [];

  return (
    <>
      <Card>
        <CardBody>
          <div className="d-flex">
            {company.logo ? (
              <img
                src={company.logo}
                alt=""
                className="rounded-circle"
                style={{
                  width: 100,
                  height: 100,
                  objectFit: "contain",
                  background: "#fff",
                  border: "2px solid #eee",
                }}
              />
            ) : (
              <div className="avatar-md rounded-circle bg-primary text-white d-flex align-items-center justify-content-center">
                <h3 className="mb-0">{company.nom?.charAt(0)}</h3>
              </div>
            )}
            <div className="flex-grow-1 align-self-center">
              <div className="text-muted">
                <h5 className="mb-1">{company.nom}</h5>
                <p className="mb-0">
                  Status:{" "}
                  <span
                    className={`badge ${
                      company.status === "ACTIVE"
                        ? "bg-success"
                        : company.status === "SUSPENDED"
                        ? "bg-warning"
                        : "bg-danger"
                    }`}
                  >
                    {company.status}
                  </span>
                </p>
              </div>
            </div>
          </div>
          <h2 className="card-title mt-4">About :</h2>
          <Row>
            <div className="mb-4">
              <div>
                <p className="mb-2">
                  <i className="mdi mdi-information me-2 text-primary"></i>{" "}
                  {company.about || "N/A"}
                </p>
              </div>
            </div>
            <div className="mb-4">
              <h2 className="card-title mt-4">Responsabilities :</h2>
              <div>
                <p className="mb-2">
                  <i className="mdi mdi-information me-2 text-primary"></i>{" "}
                  {company.responsabilities || "N/A"}
                </p>
              </div>
            </div>
          </Row>
        </CardBody>
      </Card>
      <Card>
        <TeamMembers
          managers={company.managers}
          financeManagers={company.financeManagers}
        />
      </Card>
      <Card>
        <AgenciesofCompany agencies={companyAgencies} />
      </Card>
    </>
  );
};

CompanyDetail.propTypes = {
  company: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    nom: PropTypes.string.isRequired,
    logo: PropTypes.string,
    email: PropTypes.string,
    telephone: PropTypes.string,
    status: PropTypes.oneOf(["ACTIVE", "INACTIVE", "SUSPENDED"]),
    address: PropTypes.shape({
      street: PropTypes.string,
      city: PropTypes.string,
      state: PropTypes.string,
      country: PropTypes.string,
      zipCode: PropTypes.string,
    }),
    managers: PropTypes.array,
    financeManagers: PropTypes.array,
    agencies: PropTypes.array,
    about: PropTypes.string,
    responsabilities: PropTypes.string,
  }).isRequired,
};

export default CompanyDetail;
