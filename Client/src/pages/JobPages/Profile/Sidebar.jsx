import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardBody, Col, Modal, ModalBody, Button } from "reactstrap";
import PropTypes from "prop-types";
import ProfileUpdateForm from "../../Forms/ProfileUpdateForm";

const Sidebar = ({ profile, onProfileUpdate }) => {
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  const toggleUpdateModal = () => {
    setIsUpdateModalOpen(!isUpdateModalOpen);
  };

  const handleProfileUpdate = () => {
    toggleUpdateModal();
    if (onProfileUpdate) {
      onProfileUpdate();
    }
  };

  return (
    <React.Fragment>
      <Col lg={4}>
        <Card>
          <CardBody>
            <ul className="list-unstyled vstack gap-3 mb-0">
              <li>
                <div className="d-flex">
                  <i className="bx bx-user font-size-18 text-primary"></i>
                  <div className="ms-3">
                    <h6 className="mb-1 fw-semibold">Gender:</h6>
                    {profile.gender || "Not specified"}
                  </div>
                </div>
              </li>
              <li>
                <div className="d-flex">
                  <i className="bx bx-calendar font-size-18 text-primary"></i>
                  <div className="ms-3">
                    <h6 className="mb-1 fw-semibold">Experience:</h6>
                    <span className="text-muted">
                      {profile.experience || "Not specified"} years
                    </span>
                  </div>
                </div>
              </li>
              <li>
                <div className="d-flex">
                  <i className="bx bx-envelope font-size-18 text-primary"></i>
                  <div className="ms-3">
                    <h6 className="mb-1 fw-semibold">Email:</h6>
                    <span className="text-muted">
                      {profile.email || "Not specified"}
                    </span>
                  </div>
                </div>
              </li>
              <li>
                <div className="d-flex">
                  <i className="bx bx-phone font-size-18 text-primary"></i>
                  <div className="ms-3">
                    <h6 className="mb-1 fw-semibold">Phone Number:</h6>
                    <span className="text-muted">
                      {profile.phone || "Not specified"}
                    </span>
                  </div>
                </div>
              </li>

              <li>
                <div className="d-flex">
                  <i className="mdi mdi-book-education font-size-18 text-primary"></i>
                  <div className="ms-3">
                    <h6 className="mb-1 fw-semibold">Qualification:</h6>
                    <span className="text-muted">
                      {profile.occupation || "Not specified"}
                    </span>
                  </div>
                </div>
              </li>
              <li>
                <div className="d-flex">
                  <i className="mdi mdi-office-building font-size-18 text-primary"></i>
                  <div className="ms-3">
                    <h6 className="mb-1 fw-semibold">Company</h6>
                    <span className="text-muted">
                      {profile.companyName || "Not specified"}
                    </span>
                  </div>
                </div>
              </li>

              <li className="hstack gap-2 mt-3">
                <Button
                  color="soft-success"
                  className="w-100"
                  onClick={toggleUpdateModal}
                >
                  Update Profile
                </Button>
                <Link to="#!" className="btn btn-soft-danger w-100">
                  Contact
                </Link>
              </li>
            </ul>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="border-bottom text-center">
            <h5 className="mb-3">Social Media</h5>
            <div className="hstack gap-2 justify-content-center">
              <Link to="#" className="btn btn-soft-success btn-md">
                <i className="mdi mdi-gmail me-1"></i> Gmail
              </Link>
              <Link to="#" className="btn btn-soft-info btn-md">
                <i className="mdi mdi-linkedin me-1"></i> Linkedin
              </Link>
              <Link to="#" className="btn btn-soft-primary btn-md">
                <i className="mdi mdi-github me-1"></i> Github
              </Link>
              <Link to="#" className="btn btn-soft-dark btn-md">
                <i className="mdi mdi-twitter me-1"></i> Twitter
              </Link>
            </div>
          </CardBody>
        </Card>
      </Col>

      <Modal
        isOpen={isUpdateModalOpen}
        toggle={toggleUpdateModal}
        size="lg"
        centered
      >
        <ModalBody>
          <ProfileUpdateForm onCloseModal={handleProfileUpdate} />
        </ModalBody>
      </Modal>
    </React.Fragment>
  );
};

Sidebar.propTypes = {
  profile: PropTypes.shape({
    gender: PropTypes.string,
    experience: PropTypes.string,
    email: PropTypes.string,
    phone: PropTypes.string,
    occupation: PropTypes.string,
    companyName: PropTypes.string,
    agencyName: PropTypes.string,
  }),
  onProfileUpdate: PropTypes.func,
};

Sidebar.defaultProps = {
  profile: {},
};

export default Sidebar;
