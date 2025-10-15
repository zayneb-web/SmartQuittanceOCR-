import React from "react";
import CarouselPage from "./CarouselPage";
import { Col, Container, Row } from "reactstrap";
import { Link, useLocation } from "react-router-dom";
import authOverlay from "../../assets/images/bg-auth-overlay.png";

const ConfirmMailing = () => {
  const location = useLocation();
  const email = location.state?.email;

  document.title = "Email Verified | Abshore";

  return (
    <React.Fragment>
      <div>
        <Container fluid className="p-0">
          <Row className="min-vh-100">
            <Col
              md={6}
              className="d-flex flex-column justify-content-center align-items-center"
              style={{
                minHeight: "100vh",
                background: "rgba(245, 220, 192, 0.85)",
              }}
            >
              <div
                style={{
                  background: `url(${authOverlay}) center center/cover no-repeat`,
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  zIndex: 1,
                }}
              />
              <CarouselPage />
            </Col>
            <Col
              md={6}
              className="d-flex flex-column justify-content-center align-items-center"
              style={{ minHeight: "100vh" }}
            >
              <div className="auth-full-page-content p-md-5 p-4">
                <div className="w-100">
                  <div className="d-flex flex-column h-100">
                    <div className="my-auto">
                      <div className="text-center">
                        <div className="avatar-md mx-auto">
                          <div className="avatar-title rounded-circle bg-light">
                            <i className="bx bx-check-circle h1 mb-0 text-success"></i>
                          </div>
                        </div>
                        <div className="p-2 mt-4">
                          <h4>Success !</h4>
                          <p className="text-muted">
                            Your email{" "}
                            <span className="fw-semibold">{email}</span> has
                            been verified successfully. You can now proceed to
                            login with your new password.
                          </p>
                          <div className="mt-4">
                            <Link to="/login" className="btn btn-primary">
                              Go to Login
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 mt-md-5 text-center">
                      <p className="mb-0">
                        © {new Date().getFullYear()} Abshore. All rights
                        reserved.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default ConfirmMailing;
