import React from "react";
import { useSelector } from "react-redux";

import { Row, Col, Card, CardBody } from "reactstrap";
import { Link } from "react-router-dom";

import profileImg from "../../assets/images/profile-img.png";

const WelcomeComp = () => {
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
      <Card className="overflow-hidden">
        <div className="bg-primary-subtle">
          <Row>
            <Col xs="7">
              <div className="text-primary p-3">
                <h5 className="text-primary">
                  Welcome Back, {user.fullName || "!"}
                </h5>
                <p>Abshore&apos;s Supervisor</p>
              </div>
            </Col>
            <Col xs="5" className="align-self-end">
              <img src={profileImg} alt="" className="img-fluid" />
            </Col>
          </Row>
        </div>
        <CardBody className="pt-0">
          <Row>
            <Col sm="4">
              <div className="avatar-md profile-user-wid mb-4">
                <img
                  src={user.photo}
                  alt=""
                  className="img-thumbnail rounded-circle"
                />
              </div>
              <h5 className="font-size-15 text-truncate">{user.fullName}</h5>
              <p className="text-muted mb-0 text-truncate ">{user.role}</p>
            </Col>

            <Col sm="8">
              <div className="pt-4">
                <div className="mt-4 d-flex align-items-center justify-content-center">
                  <Link to={`/super-admin-abshore/${user._id}`} className="btn btn-primary  btn-sm">
                    View Profile <i className="mdi mdi-arrow-right ms-1"></i>
                  </Link>
                </div>
              </div>
            </Col>
          </Row>
        </CardBody>
      </Card>
    </React.Fragment>
  );
};
export default WelcomeComp;
