import React, { useState } from "react";
import { Card, CardBody, Button, Row, Col, Badge, Progress } from "reactstrap";

const SolutionDemo = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const demoSteps = [
    {
      title: "Upload Quittance",
      description:
        "Simply drag and drop or select your insurance quittance document",
      icon: "bx bx-upload",
      color: "primary",
      progress: 25,
    },
    {
      title: "OCR Processing",
      description: "Advanced AI extracts all data automatically in seconds",
      icon: "bx bx-camera",
      color: "info",
      progress: 50,
    },
    {
      title: "Data Validation",
      description: "Review and edit extracted information for accuracy",
      icon: "bx bx-check-circle",
      color: "warning",
      progress: 75,
    },
    {
      title: "Generate Regulation",
      description: "Create professional regulation documents instantly",
      icon: "bx bx-file-blank",
      color: "success",
      progress: 100,
    },
  ];

  const features = [
    {
      title: "Smart OCR Technology",
      description: "Advanced AI that understands different quittance formats",
      icon: "bx bx-bulb",
      color: "primary",
    },
    {
      title: "Real-time Processing",
      description: "Extract data in seconds, not minutes",
      icon: "bx bx-time",
      color: "success",
    },
    {
      title: "Multi-format Support",
      description: "Works with Maghrebia, Carte, Upcar and more",
      icon: "bx bx-file-multiple",
      color: "info",
    },
    {
      title: "Export & Share",
      description: "Generate PDFs and Excel reports instantly",
      icon: "bx bx-export",
      color: "warning",
    },
  ];

  const handlePlayDemo = () => {
    setIsPlaying(true);
    // Simulate demo progression
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= demoSteps.length - 1) {
          clearInterval(interval);
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 2000);
  };

  return (
    <React.Fragment>
      <Card className="border-0 shadow-sm h-100" style={{ height: "500px" }}>
        <CardBody className="p-0">
          {/* Header */}
          <div className="p-3 border-bottom bg-gradient-primary text-white">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <h5 className="mb-1 text-white">
                  <i className="bx bx-play-circle me-2"></i>
                  SmartQuittance Demo
                </h5>
                <p className="mb-0 small opacity-75">
                  See how our solution transforms quittance management
                </p>
              </div>
              <Button
                color="light"
                size="sm"
                onClick={handlePlayDemo}
                disabled={isPlaying}
                className="text-primary"
              >
                <i
                  className={`bx ${isPlaying ? "bx-pause" : "bx-play"} me-1`}
                ></i>
                {isPlaying ? "Playing..." : "Play Demo"}
              </Button>
            </div>
          </div>

          {/* Video Placeholder */}
          <div className="p-3">
            <div
              className="bg-light rounded d-flex align-items-center justify-content-center"
              style={{ height: "200px", border: "2px dashed #dee2e6" }}
            >
              <div className="text-center">
                <i className="bx bx-video-plus fs-1 text-muted mb-2"></i>
                <p className="text-muted mb-0">
                  Video demonstration will be added here
                </p>
                <small className="text-muted">
                  Showcasing OCR extraction process
                </small>
              </div>
            </div>
          </div>

          {/* Demo Steps */}
          <div className="px-3">
            <h6 className="mb-3">
              <i className="bx bx-list-ul me-2"></i>
              How It Works
            </h6>

            {demoSteps.map((step, index) => (
              <div
                key={index}
                className={`d-flex align-items-center mb-3 p-2 rounded transition-all ${
                  currentStep >= index ? "bg-light" : "bg-white"
                }`}
                style={{
                  border:
                    currentStep === index
                      ? "2px solid var(--bs-primary)"
                      : "1px solid #dee2e6",
                  transition: "all 0.3s ease",
                }}
              >
                <div
                  className={`rounded-circle d-flex align-items-center justify-content-center me-3 ${
                    currentStep >= index ? `bg-${step.color}` : "bg-light"
                  }`}
                  style={{ width: "40px", height: "40px" }}
                >
                  <i
                    className={`bx ${step.icon} ${
                      currentStep >= index ? "text-white" : "text-muted"
                    }`}
                  ></i>
                </div>
                <div className="flex-grow-1">
                  <h6
                    className={`mb-1 ${
                      currentStep >= index ? "fw-bold" : "fw-normal"
                    }`}
                  >
                    {step.title}
                  </h6>
                  <p className="mb-1 small text-muted">{step.description}</p>
                  <Progress
                    value={currentStep >= index ? step.progress : 0}
                    color={step.color}
                    className="mb-0"
                    style={{ height: "4px" }}
                  />
                </div>
                {currentStep > index && (
                  <Badge color="success" className="ms-2">
                    <i className="bx bx-check"></i>
                  </Badge>
                )}
              </div>
            ))}
          </div>

          {/* Features */}
          <div className="px-3 pb-3">
            <h6 className="mb-3">
              <i className="bx bx-star me-2"></i>
              Key Features
            </h6>
            <Row>
              {features.map((feature, index) => (
                <Col key={index} xs="6" className="mb-2">
                  <div className="text-center p-2 rounded bg-light">
                    <i
                      className={`bx ${feature.icon} fs-4 text-${feature.color} mb-1`}
                    ></i>
                    <h6 className="mb-1 small fw-bold">{feature.title}</h6>
                    <p className="mb-0 small text-muted">
                      {feature.description}
                    </p>
                  </div>
                </Col>
              ))}
            </Row>
          </div>
        </CardBody>
      </Card>
    </React.Fragment>
  );
};

export default SolutionDemo;
