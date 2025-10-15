import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Col, Row } from "reactstrap";

//import images
import avatar from "../../assets/images/users/avatar-1.jpg";

const Section = () => {
  let user = useSelector((state) => state.auth && state.auth.user);
  if (!user) {
    const stored = localStorage.getItem("authUser");
    if (stored) user = JSON.parse(stored);
  }

  if (!user) {
    return <div>Loading user...</div>;
  }

  return (
    <React.Fragment>
      <Row className="mb-4">
        <Col lg={12}>
          <div className="d-flex align-items-center">
            <img
              src={user.photo || avatar}
              alt=""
              className="avatar-sm rounded"
              onError={(e) => {
                e.target.src = avatar;
              }}
            />
            <div className="ms-3 flex-grow-1">
              <h5 className="mb-2 card-title">Hello, {user.fullName || "!"}</h5>
              <p className="text-muted mb-0">
                 Manage your agencies and licenses
              </p>
            </div>
            <div className="d-flex gap-2">
              <Link to="/agencies" className="btn btn-primary">
                <i className="bx bx-building align-middle me-1"></i>
                Manage Agencies
              </Link>
              <Link to="/licenses" className="btn btn-outline-primary">
                <i className="bx bx-key align-middle me-1"></i>
                Licenses
              </Link>
            </div>
          </div>
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default Section;
