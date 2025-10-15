import PropTypes from "prop-types";
import { Card, CardBody, Row } from "reactstrap";
import TeamMembers from "./teamMembers";
import AgentsofAgency from "./AgentsofAgency";

const AgencyDetail = ({
  agency,
  agents,
  companyManager,
  adminAgency,
  company,
  getCompanyName,
}) => {
  const agencyAgents = agents || [];

  return (
    <>
      <Card className="mb-4">
        <CardBody>
          <div className="d-flex">
            {agency.logo ? (
              <img
                src={agency.logo}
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
                <h3 className="mb-0">{agency.name?.charAt(0)}</h3>
              </div>
            )}
            <div className="flex-grow-1 align-self-center ms-4">
              <div className="text-muted">
                <h5 className="mb-1">{agency.name}</h5>
                <p className="mb-0">
                  Code: <span className="fw-semibold">{agency.code}</span>
                </p>
                <p className="mb-0">
                  Status:{" "}
                  <span
                    className={`badge ${
                      agency.status === "ACTIVE"
                        ? "bg-success"
                        : agency.status === "INACTIVE"
                        ? "bg-danger"
                        : "bg-warning"
                    }`}
                  >
                    {agency.status}
                  </span>
                </p>
                <p className="mb-0">
                  Company:{" "}
                  <span className="fw-semibold">
                    {getCompanyName(agency, company)}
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
                  {agency.about || "N/A"}
                </p>
              </div>
            </div>
            <div className="mb-4">
              <h2 className="card-title mt-4">Responsibilities :</h2>
              <div>
                <p className="mb-2">
                  <i className="mdi mdi-information me-2 text-primary"></i>{" "}
                  {agency.responsibilities || "N/A"}
                </p>
              </div>
            </div>
          </Row>
        </CardBody>
      </Card>
      <Card className="mb-4">
        <TeamMembers
          adminAgency={adminAgency}
          companyManager={companyManager}
        />
      </Card>
      <Card>
        <AgentsofAgency agents={agencyAgents} />
      </Card>
    </>
  );
};

AgencyDetail.propTypes = {
  agency: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    code: PropTypes.string.isRequired,
    logo: PropTypes.string,
    status: PropTypes.oneOf(["ACTIVE", "INACTIVE", "PENDING"]),
    company: PropTypes.shape({
      nom: PropTypes.string,
    }),
    adminAgency: PropTypes.object,
    companyManager: PropTypes.object,
    agents: PropTypes.array,
    about: PropTypes.string,
    responsibilities: PropTypes.string,
  }).isRequired,
  agents: PropTypes.array,
  companyManager: PropTypes.object,
  adminAgency: PropTypes.object,
  company: PropTypes.object,
  getCompanyName: PropTypes.func.isRequired,
};

export default AgencyDetail;
