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
  Button,
  Alert,
} from "reactstrap";
import CarouselPage from "./CarouselPage";
import * as Yup from "yup";
import { useFormik } from "formik";
import authOverlay from "../../assets/images/bg-auth-overlay.png";
import { handleFileUpload } from "../../api/management";
import { signupSuperAdminAbshore } from "../../api/auth";

const Register = () => {
  console.log("=== Register component rendered ===");
  document.title = "Register | Abshore";

  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(null);
  const [passwordShow, setPasswordShow] = useState(false);
  const [confirmPasswordShow, setConfirmPasswordShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  //form validation
  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      fullName: "",
      email: "",
      password: "",
      phoneNumber: "",
      photo: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      fullName: Yup.string().required("Please Enter Your Full Name"),
      email: Yup.string().required("Please Enter Your Email"),
      password: Yup.string().required("Please Enter Your Password"),
      confirmPassword: Yup.string()
        .required("Please confirm your password !")
        .oneOf([Yup.ref("password"), null], "Passwords must match"),
      phoneNumber: Yup.string().required("Please Enter Your Phone Number"),
      photo: Yup.string().required("Please Upload a Photo"),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      setError("");

      try {
        const response = await signupSuperAdminAbshore({
          fullName: values.fullName,
          email: values.email,
          password: values.password,
          phoneNumber: values.phoneNumber,
          photo: values.photo,
        });

        console.log("Registration successful:", response.data);
        // Navigate to login page after successful registration
        navigate("/login");
      } catch (err) {
        console.error("Registration error:", err);
        setError(
          err.response?.data?.message ||
            "Registration failed. Please try again."
        );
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
                    <div className="my-auto">
                      <div>
                        <h5 className="text-primary">Register account</h5>
                        <p className="text-muted">
                          Get your free Skote account now.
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
                          {error && <Alert color="danger">{error}</Alert>}
                          <Row>
                            <Col md={12}>
                              <div className="mb-3">
                                <Label className="form-label">Full Name</Label>
                                <Input
                                  id="fullName"
                                  name="fullName"
                                  className="form-control"
                                  placeholder="Enter full name"
                                  type="text"
                                  onChange={validation.handleChange}
                                  onBlur={validation.handleBlur}
                                  value={validation.values.fullName || ""}
                                  invalid={
                                    validation.touched.fullName &&
                                    validation.errors.fullName
                                      ? true
                                      : false
                                  }
                                />
                                {validation.touched.fullName &&
                                validation.errors.fullName ? (
                                  <FormFeedback type="invalid">
                                    {validation.errors.fullName}
                                  </FormFeedback>
                                ) : null}
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <Col md={6}>
                              <div className="mb-3">
                                <Label className="form-label">Email</Label>
                                <Input
                                  id="email"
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
                            </Col>
                            <Col md={6}>
                              <div className="mb-3">
                                <Label className="form-label">
                                  Phone Number
                                </Label>
                                <Input
                                  name="phoneNumber"
                                  type="text"
                                  placeholder="Enter phone number"
                                  onChange={validation.handleChange}
                                  onBlur={validation.handleBlur}
                                  value={validation.values.phoneNumber || ""}
                                  invalid={
                                    validation.touched.phoneNumber &&
                                    validation.errors.phoneNumber
                                      ? true
                                      : false
                                  }
                                />
                                {validation.touched.phoneNumber &&
                                validation.errors.phoneNumber ? (
                                  <FormFeedback type="invalid">
                                    {validation.errors.phoneNumber}
                                  </FormFeedback>
                                ) : null}
                              </div>
                            </Col>
                          </Row>

                          <Row>
                            <Col md={6}>
                              <div className="mb-3">
                                <Label className="form-label">Password</Label>
                                <div className="position-relative">
                                  <Input
                                    name="password"
                                    type={passwordShow ? "text" : "password"}
                                    placeholder="Enter password"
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
                                    onClick={() =>
                                      setPasswordShow(!passwordShow)
                                    }
                                    className="btn position-absolute"
                                    type="button"
                                    style={{
                                      right: "10px",
                                      top: "50%",
                                      transform: "translateY(-50%)",
                                      background: "transparent",
                                      border: "none",
                                      color: "#6c757d",
                                      zIndex: 10,
                                    }}
                                  >
                                    <i className="mdi mdi-eye-outline"></i>
                                  </button>
                                </div>
                                {validation.touched.password &&
                                validation.errors.password ? (
                                  <FormFeedback type="invalid">
                                    {validation.errors.password}
                                  </FormFeedback>
                                ) : null}
                              </div>
                            </Col>
                            <Col md={6}>
                              <div className="mb-3">
                                <Label className="form-label">
                                  Confirm Password
                                </Label>
                                <div className="position-relative">
                                  <Input
                                    name="confirmPassword"
                                    type={
                                      confirmPasswordShow ? "text" : "password"
                                    }
                                    placeholder="your password"
                                    onChange={validation.handleChange}
                                    onBlur={validation.handleBlur}
                                    value={
                                      validation.values.confirmPassword || ""
                                    }
                                    invalid={
                                      validation.touched.confirmPassword &&
                                      validation.errors.confirmPassword
                                        ? true
                                        : false
                                    }
                                  />
                                  <button
                                    onClick={() =>
                                      setConfirmPasswordShow(
                                        !confirmPasswordShow
                                      )
                                    }
                                    className="btn position-absolute"
                                    type="button"
                                    style={{
                                      right: "10px",
                                      top: "50%",
                                      transform: "translateY(-50%)",
                                      background: "transparent",
                                      border: "none",
                                      color: "#6c757d",
                                      zIndex: 10,
                                    }}
                                  >
                                    <i className="mdi mdi-eye-outline"></i>
                                  </button>
                                </div>
                                {validation.touched.confirmPassword &&
                                validation.errors.confirmPassword ? (
                                  <FormFeedback type="invalid">
                                    {validation.errors.confirmPassword}
                                  </FormFeedback>
                                ) : null}
                              </div>
                            </Col>
                          </Row>
                          <Row>
                            <Col md={12}>
                              <div className="mb-3">
                                <Label className="form-label">Photo</Label>
                                <Input
                                  name="photo"
                                  type="file"
                                  accept="image/*"
                                  onChange={async (e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                      try {
                                        const url = await handleFileUpload(
                                          file,
                                          "image"
                                        );
                                        setSelectedImage(url);
                                        validation.setFieldValue("photo", url);
                                      } catch (error) {
                                        console.log(error);
                                        alert("Image upload failed");
                                        setSelectedImage(null);
                                        validation.setFieldValue("photo", "");
                                      }
                                    }
                                  }}
                                  invalid={
                                    !!validation.errors.photo &&
                                    validation.touched.photo
                                  }
                                />
                                {selectedImage && (
                                  <div className="mt-2">
                                    <img
                                      src={selectedImage}
                                      alt="Photo preview"
                                      className="img-thumbnail"
                                      style={{ maxWidth: "200px" }}
                                    />
                                  </div>
                                )}
                                {validation.touched.photo &&
                                validation.errors.photo ? (
                                  <FormFeedback type="invalid">
                                    {validation.errors.photo}
                                  </FormFeedback>
                                ) : null}
                              </div>
                            </Col>
                          </Row>

                          <div>
                            <p className="mb-0">
                              By registering you agree to the Abshore{" "}
                              <a href="#" className="text-primary">
                                Terms of Use
                              </a>
                            </p>
                          </div>
                          <div className="mt-4 d-grid">
                            <Button
                              className="btn btn-primary waves-effect waves-light "
                              type="submit"
                              disabled={loading}
                            >
                              {loading ? "Registering..." : "Register"}
                            </Button>
                          </div>
                        </Form>

                        <div className="mt-5 text-center">
                          <p>
                            Already have an account ?{" "}
                            <Link
                              to="/login"
                              className="fw-medium text-primary"
                            >
                              {" "}
                              Login
                            </Link>{" "}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 mt-md-5 text-center">
                      <p className="mb-0">
                        © {new Date().getFullYear()}. Crafted with{" "}
                        <i className="mdi mdi-heart text-danger"></i> by Rajhi
                        Zeineb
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

export default Register;
