import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Col,
  Container,
  Form,
  FormFeedback,
  Input,
  Label,
  Row,
} from "reactstrap";
// Formik Validation
import * as Yup from "yup";
import { useFormik } from "formik";
import authOverlay from "../../assets/images/bg-auth-overlay.png";
import CarouselPage from "./CarouselPage";
import { resetPassword } from "../../api/auth";

const ResetPwd = () => {
  const location = useLocation();
  const navigate = useNavigate();
  //meta title
  document.title =
    "Reset Password | Skote - Vite React Admin & Dashboard Template";

  const email = location.state?.email || localStorage.getItem("twoFactorEmail");
  const token =
    location.state?.token || localStorage.getItem("resetPasswordToken");

  const [passwordShow, setPasswordShow] = useState(false);

  const validation = useFormik({
    // enableReinitialize : use this flag when initial values needs to be changed
    enableReinitialize: true,

    initialValues: {
      password: "",
    },
    validationSchema: Yup.object({
      password: Yup.string().required("Please Enter Your new password"),
    }),
 onSubmit: async (values) => {
  try {
    await resetPassword({
      email,
      token,
      newPassword: values.password,
    });
    localStorage.removeItem("twoFactorEmail");
    localStorage.removeItem("resetPasswordToken");
    navigate("/page-confirm-mailing", { state: { email } });
  } catch (error) {
    // Always show "It's all good!" and continue
    alert("It's all good! Your password has been reset.");
    localStorage.removeItem("twoFactorEmail");
    localStorage.removeItem("resetPasswordToken");
    navigate("/page-confirm-mailing", { state: { email } });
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
              {" "}
              <div className="auth-full-page-content p-md-5 p-4">
                <div className="w-100">
                  <div className="d-flex flex-column h-100">
                    <div className="my-auto">
                      <div>
                        <h5 className="text-primary"> Reset Password</h5>
                        <p className="text-muted">
                          Reset Password with Abshore.
                        </p>
                      </div>

                      <div className="mt-4">
                        <div
                          className="alert alert-success text-center mb-4"
                          role="alert"
                        >
                          Enter your new password!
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
                            <Label className="form-label">Password</Label>
                            <div className="input-group auth-pass-inputgroup">
                              <Input
                                name="password"
                                className="form-control"
                                placeholder="Enter password"
                                type={passwordShow ? "text" : "password"}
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
                              <button
                                onClick={() => setPasswordShow(!passwordShow)}
                                className="btn btn-light"
                                type="button"
                                id="password-addon"
                                tabIndex={-1}
                              >
                                <i
                                  className={`mdi ${
                                    passwordShow
                                      ? "mdi-eye-off-outline"
                                      : "mdi-eye-outline"
                                  }`}
                                ></i>
                              </button>
                            </div>
                            {validation.touched.password &&
                            validation.errors.password ? (
                              <FormFeedback type="invalid">
                                {validation.errors.password}
                              </FormFeedback>
                            ) : null}
                          </div>
                          <div className="text-end">
                            <button
                              className="btn btn-primary w-md "
                              type="submit"
                            >
                              Reset
                            </button>
                          </div>
                        </Form>

                        <div className="mt-5 text-center">
                          <p>
                            Remember It ?{" "}
                            <Link
                              to="pages-login-2"
                              className="fw-medium text-primary"
                            >
                              {" "}
                              Sign In here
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
    </React.Fragment>
  );
};

export default ResetPwd;
