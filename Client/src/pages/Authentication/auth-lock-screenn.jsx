import React, { useState } from "react";
import PropTypes from "prop-types";
import {
  Col,
  Container,
  Row,
  Alert,
  Form,
  Label,
  Input,
  FormFeedback,
} from "reactstrap";

import { Link, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import { useFormik } from "formik";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import user from "../../assets/images/users/avatar-1.jpg";
import CarouselPage from "./CarouselPage";
import authOverlay from "../../assets/images/bg-auth-overlay.png";

// Helper function to get user info
const getUserInfo = () => {
  try {
    const authUser = localStorage.getItem("authUser");
    if (authUser) {
      return JSON.parse(authUser);
    }
    return null;
  } catch (error) {
    console.error("Error getting user info:", error);
    return null;
  }
};
const LockScreenn = () => {
  document.title =
    "Lock Screen 2 | Skote - Vite React Admin & Dashboard Template";

  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      password: "",
    },
    validationSchema: Yup.object({
      password: Yup.string().required("Please Enter Your Password"),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      setError("");

      try {
        // Get stored user info
        const userInfo = getUserInfo();
        if (!userInfo) {
          setError("No user session found. Please login again.");
          return;
        }

        // For demo purposes, we'll check if password matches a simple pattern
        // In a real app, you'd validate against the backend
        if (values.password.length >= 6) {
          // Success - redirect to dashboard
          toast.success("Screen unlocked successfully!");
          navigate("/dashboard");
        } else {
          setError("Invalid password. Please try again.");
        }
      } catch (err) {
        setError("An error occurred. Please try again.");
        console.error("Unlock error:", err);
      } finally {
        setLoading(false);
      }
    },
  });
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
                    <div className="mb-4 mb-md-5"></div>
                    <div className="my-auto">
                      <div>
                        <h5 className="text-primary">Lock screen</h5>
                        <p className="text-muted">
                          Enter your password to unlock the screen!
                        </p>
                      </div>

                      <div className="mt-4">
                        <Form
                          className="form-horizontal"
                          onSubmit={(e) => {
                            e.preventDefault();
                            validation.handleSubmit();
                            return false;
                          }}
                        >
                          {error ? <Alert color="danger">{error}</Alert> : null}

                          <div className="user-thumb text-center mb-4">
                            {(() => {
                              const userInfo = getUserInfo();
                              return (
                                <>
                                  <img
                                    src={userInfo?.photo || user}
                                    className="rounded-circle img-thumbnail avatar-md"
                                    alt="thumbnail"
                                    onError={(e) => {
                                      e.target.src = user;
                                    }}
                                  />
                                  <h5 className="font-size-15 mt-3">
                                    {userInfo?.fullName ||
                                      userInfo?.name ||
                                      "User"}
                                  </h5>
                                  <p className="text-muted font-size-12">
                                    {userInfo?.email || "No email available"}
                                  </p>
                                </>
                              );
                            })()}
                          </div>

                          <div className="mb-3">
                            <Label className="form-label">Password</Label>
                            <Input
                              name="password"
                              className="form-control"
                              placeholder="Enter Password"
                              type="password"
                              onChange={validation.handleChange}
                              onBlur={validation.handleBlur}
                              value={validation.values.password || ""}
                              invalid={
                                validation.touched.password &&
                                validation.errors.password
                                  ? true
                                  : false
                              }
                            />
                            {validation.touched.password &&
                            validation.errors.password ? (
                              <FormFeedback type="invalid">
                                {validation.errors.password}
                              </FormFeedback>
                            ) : null}
                          </div>

                          <div className="text-end">
                            <button
                              className="btn btn-primary w-md"
                              type="submit"
                              disabled={loading}
                            >
                              {loading ? (
                                <>
                                  <span
                                    className="spinner-border spinner-border-sm me-2"
                                    role="status"
                                    aria-hidden="true"
                                  ></span>
                                  Unlocking...
                                </>
                              ) : (
                                "Unlock"
                              )}
                            </button>
                          </div>
                        </Form>
                        <div className="mt-5 text-center">
                          <p>
                            Not you ? return{" "}
                            <Link
                              to="pages-register-2"
                              className="fw-medium text-primary"
                            >
                              {" "}
                              Sign In{" "}
                            </Link>{" "}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 mt-md-5 text-center">
                      <p className="mb-0">
                        © {new Date().getFullYear()} Skote. Crafted with{" "}
                        <i className="mdi mdi-heart text-danger"></i> by
                        Themesbrand
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
      <ToastContainer />
    </React.Fragment>
  );
};

LockScreenn.propTypes = {
  error: PropTypes.any,
};

export default LockScreenn;
