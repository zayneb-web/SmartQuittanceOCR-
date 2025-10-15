import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Col,
  Container,
  Form,
  FormFeedback,
  Input,
  Label,
  Row,
  Alert,
} from "reactstrap";
// Formik Validation
import * as Yup from "yup";
import { useFormik } from "formik";
import authOverlay from "../../assets/images/bg-auth-overlay.png";
import CarouselPage from "./CarouselPage";
import { forgotPassword } from "../../api/auth";

const Recoverpw2 = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  //meta title
  document.title = "Reset Password | Abshore";

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      setError("");
      console.log("Sending request with values:", values); // Debug log
      const response = await forgotPassword(values);
      console.log("API Response:", response); // Debug log
      if (response.data) {
        // Store email in localStorage for two-step verification
        localStorage.setItem("twoFactorEmail", values.email);
        navigate("/auth-email-verification", {
          state: { email: values.email },
        });
      }
    } catch (error) {
      console.error("Full error object:", error); // Debug log
      console.error("Error response:", error.response); // Debug log
      setError(
        error.response?.data?.message ||
          error.message ||
          "Failed to send reset email. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const validation = useFormik({
    // enableReinitialize : use this flag when initial values needs to be changed
    enableReinitialize: true,

    initialValues: {
      email: "",
    },
    validationSchema: Yup.object({
      email: Yup.string().required("Please Enter Your Email"),
    }),
    onSubmit: handleSubmit,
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
              {" "}
              <div className="auth-full-page-content p-md-5 p-4">
                <div className="w-100">
                  <div className="d-flex flex-column h-100">
                    <div className="my-auto">
                      <div>
                        <h5 className="text-primary">Reset Password</h5>
                        <p className="text-muted">
                          Reset Password with Abshore.
                        </p>
                      </div>

                      <div className="mt-4">
                        {error && (
                          <Alert color="danger" className="text-center mb-4">
                            {error}
                          </Alert>
                        )}
                        <div
                          className="alert alert-success text-center mb-4"
                          role="alert"
                        >
                          Enter your Email and instructions will be sent to you!
                        </div>

                        <Form
                          className="form-horizontal"
                          onSubmit={(e) => {
                            e.preventDefault();
                            validation.handleSubmit();
                            return false;
                          }}
                        >
                          <div className="mb-3">
                            <Label className="form-label">Email</Label>
                            <Input
                              name="email"
                              className="form-control"
                              placeholder="Enter email"
                              type="email"
                              onChange={validation.handleChange}
                              onBlur={validation.handleBlur}
                              value={validation.values.email || ""}
                              invalid={
                                validation.touched.email &&
                                validation.errors.email
                                  ? true
                                  : false
                              }
                            />
                            {validation.touched.email &&
                            validation.errors.email ? (
                              <FormFeedback type="invalid">
                                {validation.errors.email}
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
                                    className="spinner-border spinner-border-sm me-1"
                                    role="status"
                                    aria-hidden="true"
                                  ></span>
                                  Sending...
                                </>
                              ) : (
                                "Reset"
                              )}
                            </button>
                          </div>
                        </Form>

                        <div className="mt-5 text-center">
                          <p>
                            Remember It ?{" "}
                            <Link
                              to="/login"
                              className="fw-medium text-primary"
                            >
                              Sign In here
                            </Link>
                          </p>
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

export default Recoverpw2;
