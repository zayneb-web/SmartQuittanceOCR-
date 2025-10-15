import PropTypes from "prop-types";
import { CardBody, Col, Row } from "reactstrap";

const TeamMembers = ({ adminAgency, companyManager }) => {
  return (
    <CardBody>
      <h4 className="card-title mb-4">Team Members</h4>
      <Row>
        {/* Admin Agency */}
        <Col lg={6}>
          <div className="d-flex align-items-center mb-4">
            <div className="flex-shrink-0">
              <div className="avatar-sm">
                <div className="avatar-title bg-primary rounded-circle">
                  <i className="mdi mdi-account-cog text-white"></i>
                </div>
              </div>
            </div>
            <div className="flex-grow-1 ms-3">
              <h5 className="mb-1">Admin Agency</h5>
              <p className="text-muted mb-0">
                {adminAgency?.fullName || "N/A"}
              </p>
              <p className="text-muted mb-0">{adminAgency?.email || "N/A"}</p>
            </div>
          </div>
        </Col>

        {/* Company Manager */}
        <Col lg={6}>
          <div className="d-flex align-items-center mb-4">
            <div className="flex-shrink-0">
              <div className="avatar-sm">
                <div className="avatar-title bg-success rounded-circle">
                  <i className="mdi mdi-account-multiple text-white"></i>
                </div>
              </div>
            </div>
            <div className="flex-grow-1 ms-3">
              <h5 className="mb-1">Company Manager</h5>
              <p className="text-muted mb-0">
                {companyManager?.name || companyManager?.fullName || "N/A"}
              </p>
              <p className="text-muted mb-0">
                {companyManager?.email || "N/A"}
              </p>
            </div>
          </div>
        </Col>
      </Row>
    </CardBody>
  );
};

TeamMembers.propTypes = {
  adminAgency: PropTypes.shape({
    name: PropTypes.string,
    fullName: PropTypes.string,
    email: PropTypes.string,
  }),
  companyManager: PropTypes.shape({
    name: PropTypes.string,
    fullName: PropTypes.string,
    email: PropTypes.string,
    company: PropTypes.shape({
      nom: PropTypes.string,
    }),
  }),
};

export default TeamMembers;
