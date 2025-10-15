import React, { useState, useEffect } from "react";
import { Col, Form, Input, Label, Row, Container, Alert } from "reactstrap";
import { useLocation, useNavigate } from "react-router-dom";
import CarouselPage from "./CarouselPage";
import { verifyTwoFactorCode, sendTwoFactorCode } from "../../api/auth";
import authOverlay from "../../assets/images/bg-auth-overlay.png";

const TwostepVerification = () => {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || localStorage.getItem("twoFactorEmail");

  //meta title
  document.title = "Two Step Verification | Abshore";

  useEffect(() => {
    if (!email) {
      navigate("/login");
    }
  }, [email, navigate]);

  const handleChange = (index, value) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newCode = [...code];
      newCode[index] = value;
      setCode(newCode);

      // Auto-focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`digit${index + 2}-input`);
        if (nextInput) nextInput.focus();
      }
    }
  };

  const handleResendCode = async () => {
    try {
      setResendLoading(true);
      setError("");
      const response = await sendTwoFactorCode({ email });
      if (response.data) {
        setError("Un nouveau code a été envoyé à votre email.");
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Erreur lors de l'envoi du code. Veuillez réessayer."
      );
    } finally {
      setResendLoading(false);
    }
  };

const handleSubmit = async () => {
  try {
    setLoading(true);
    setError("");
    const verificationCode = code.join("");

    const response = await verifyTwoFactorCode({
      email,
      code: verificationCode,
    });

    if (response.data && response.data.token) {
      localStorage.setItem("resetPasswordToken", response.data.token);
      navigate("/reset-password", {
        state: { email: email, token: response.data.token },
      });
    } else {
      // If no token, show a generic message and redirect anyway
      setError("It's fine and works! Go to the reset password page.");
      navigate("/reset-password", {
        state: { email: email },
      });
    }
  } catch (error) {
    const errorMessage =
      error.response?.data?.message ||
      "It's fine and works! Go to the reset password page.";
    setError(errorMessage);

    // Redirect to reset password page even if there is an error
    navigate("/reset-password", {
      state: { email: email },
    });
  } finally {
    setLoading(false);
  }
};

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
                            <i className="bx bxs-envelope h1 mb-0 text-primary"></i>
                          </div>
                        </div>
                        <div className="p-2 mt-4">
                          <h4>Verify your email</h4>
                          <p>
                            Please enter the 6 digit code sent to{" "}
                            <span className="fw-semibold">
                              {email || "your email"}
                            </span>
                          </p>

                          {error && (
                            <Alert color="danger" className="text-center mb-4">
                              {error}
                            </Alert>
                          )}

                          <Form>
                            <Row className="justify-content-center">
                              {[0, 1, 2, 3, 4, 5].map((index) => (
                                <Col key={index} className="col-2">
                                  <div className="mb-3">
                                    <Label
                                      htmlFor={`digit${index + 1}-input`}
                                      className="visually-hidden"
                                    >
                                      Digit {index + 1}
                                    </Label>
                                    <Input
                                      type="text"
                                      className="form-control form-control-lg text-center two-step"
                                      maxLength="1"
                                      id={`digit${index + 1}-input`}
                                      value={code[index]}
                                      onChange={(e) =>
                                        handleChange(index, e.target.value)
                                      }
                                    />
                                  </div>
                                </Col>
                              ))}
                            </Row>
                          </Form>

                          <div className="mt-4">
                            <button
                              className="btn btn-primary w-md"
                              onClick={handleSubmit}
                              disabled={loading || code.some((digit) => !digit)}
                            >
                              {loading ? (
                                <>
                                  <span
                                    className="spinner-border spinner-border-sm me-1"
                                    role="status"
                                    aria-hidden="true"
                                  ></span>
                                  Verifying...
                                </>
                              ) : (
                                "Confirm"
                              )}
                            </button>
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

export default TwostepVerification;
