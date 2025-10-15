import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Button,
  Badge,
  Alert,
  Progress,
  Modal,
  ModalHeader,
  ModalBody,
  Input,
  Form,
  FormGroup,
  Label,
} from "reactstrap";
import Breadcrumbs from "../../components/Common/Breadcrumb";
import { Link, useNavigate } from "react-router-dom";
import Dropzone from "react-dropzone";
import classnames from "classnames";

//Import API
import { getCompanies } from "../../api/management";
import QuittanceService from "../../services/quittanceService";


const UploadGuide = () => {
  const navigate = useNavigate();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [modal, setModal] = useState(false);
  const [activeTab, setActiveTab] = useState(1);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState("");
  const [loading, setLoading] = useState(false);
  const [passedSteps, setPassedSteps] = useState([1]);

  document.title = "Upload Quittance Guide | Abshore";

  const uploadMethods = [
    {
      title: "Drag & Drop",
      description: "Simply drag your files and drop them in the upload area",
      icon: "bx bx-mouse",
      color: "primary",
      steps: [
        "Open the upload page",
        "Drag your quittance files from your computer",
        "Drop them in the designated upload area",
        "Wait for the upload to complete",
      ],
    },
    {
      title: "Click to Browse",
      description: "Click the upload button to select files from your computer",
      icon: "bx bx-folder-open",
      color: "success",
      steps: [
        "Click the 'Choose Files' button",
        "Navigate to your quittance files",
        "Select one or multiple files",
        "Click 'Open' to start upload",
      ],
    },
    {
      title: "Bulk Upload",
      description: "Upload multiple files at once for batch processing",
      icon: "bx bx-upload",
      color: "info",
      steps: [
        "Prepare all your quittance files",
        "Select multiple files at once",
        "Upload them together",
        "Monitor batch processing progress",
      ],
    },
  ];

  const fileRequirements = [
    {
      requirement: "File Format",
      value: "PDF, JPG, PNG, TIFF",
      icon: "bx bx-file",
      color: "primary",
    },
    {
      requirement: "File Size",
      value: "Maximum 10MB per file",
      icon: "bx bx-data",
      color: "success",
    },
    {
      requirement: "Resolution",
      value: "Minimum 300 DPI",
      icon: "bx bx-image",
      color: "info",
    },
    {
      requirement: "Language",
      value: "French, Arabic, English",
      icon: "bx bx-globe",
      color: "warning",
    },
  ];

  const bestPractices = [
    {
      title: "Image Quality",
      description:
        "Ensure clear, high-resolution images for better OCR accuracy",
      icon: "bx bx-image",
      tips: [
        "Use good lighting when photographing documents",
        "Avoid shadows and glare",
        "Keep the camera steady",
        "Ensure all text is readable",
      ],
    },
    {
      title: "File Organization",
      description: "Organize your files for easier processing and management",
      icon: "bx bx-folder",
      tips: [
        "Use descriptive file names",
        "Group related documents together",
        "Create backup copies",
        "Use consistent naming conventions",
      ],
    },
    {
      title: "Document Preparation",
      description: "Prepare documents before uploading for optimal results",
      icon: "bx bx-file-check",
      tips: [
        "Remove staples and paper clips",
        "Flatten folded documents",
        "Clean any smudges or marks",
        "Ensure complete document is visible",
      ],
    },
  ];

  const commonIssues = [
    {
      issue: "File too large",
      solution: "Compress the image or convert to a smaller format",
      severity: "warning",
    },
    {
      issue: "Unsupported format",
      solution: "Convert to PDF, JPG, PNG, or TIFF format",
      severity: "danger",
    },
    {
      issue: "Poor image quality",
      solution: "Rescan or rephotograph with better lighting",
      severity: "warning",
    },
    {
      issue: "Upload timeout",
      solution: "Check internet connection and try again",
      severity: "info",
    },
  ];

  // Fetch companies on component mount
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        const response = await getCompanies();
        setCompanies(response.data || []);
        console.log("Fetched companies:", response.data);
      } catch (error) {
        console.error("Error fetching companies:", error);
        setCompanies([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const togglemodal = () => {
    setModal(!modal);
  };

  const toggleTab = (tab) => {
    if (activeTab !== tab) {
      const modifiedSteps = [...passedSteps];
      modifiedSteps.push(tab);
      setActiveTab(tab);
      setPassedSteps(modifiedSteps);
    }
  };

  const handleAcceptedFiles = (files) => {
    files.map((file) =>
      Object.assign(file, {
        preview: URL.createObjectURL(file),
        formattedSize: formatBytes(file.size),
      })
    );
    setSelectedFiles(files);
  };

  /**
   * Formats the size
   */
  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];

    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  const handleSend = async () => {
    const fileObj = selectedFiles[0];

    if (!selectedCompany || !fileObj) {
      alert("Please select a company and upload a file");
      return;
    }

    try {
      // Validate file before upload
      QuittanceService.validateFile(fileObj);

      setLoading(true);

      // Upload quittance using the service with companyName
      const response = await QuittanceService.uploadQuittance(
        fileObj,
        selectedCompany // Use the selected company name directly
      );

      // Format the response for display
      const result = {
        id: response.quittance.id,
        companyName: response.quittance.company?.nom || selectedCompany,
        fileName: fileObj.name,
        imageUrl: response.quittance.imageUrl,
        status: response.quittance.status,
        uploadedAt: response.quittance.uploadedAt,
        extractedData: QuittanceService.formatExtractedData(
          response.extractedData
        ),
        rawExtractedData: response.extractedData,
        // Add backend quittance data
        quittanceData: response.quittance,
      };

      setModal(false);

      // Navigate to edit page with the data
      navigate("/quittance-edit", { state: { quittanceData: result } });
    } catch (error) {
      console.error("Error uploading quittance:", error);

      let errorMessage = "Error uploading quittance";
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }

      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const simulateUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs
            title="Help & Support"
            breadcrumbItem="Upload Quittance Guide"
          />

          {/* Header */}
          <Row className="mb-4">
            <Col lg="12">
              <Card className="border-0 shadow-sm">
                <CardBody className="p-4">
                  <div className="d-flex align-items-center mb-3">
                    <i className="bx bx-upload fs-1 text-primary me-3"></i>
                    <div>
                      <h3 className="mb-1">Upload Quittance Guide</h3>
                      <p className="text-muted mb-0">
                        Learn how to properly upload and prepare your quittance
                        documents for processing
                      </p>
                    </div>
                  </div>
                  <Alert color="success" className="mb-0">
                    <i className="bx bx-check-circle me-2"></i>
                    <strong>Quick Start:</strong> Follow this guide to ensure
                    successful uploads and optimal OCR processing results.
                  </Alert>
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* Upload Methods */}
          <Row className="mb-4">
            <Col lg="12">
              <Card className="border-0 shadow-sm">
                <CardBody className="p-4">
                  <h4 className="mb-4">
                    <i className="bx bx-mouse me-2"></i>
                    Upload Methods
                  </h4>

                  <Row>
                    {uploadMethods.map((method, index) => (
                      <Col key={index} lg="4" className="mb-3">
                        <div
                          className="p-3 rounded border h-100"
                          style={{ backgroundColor: "#f8f9fa" }}
                        >
                          <div className="text-center mb-3">
                            <i
                              className={`bx ${method.icon} fs-1 text-${method.color} mb-2`}
                            ></i>
                            <h5 className="mb-2">{method.title}</h5>
                            <p className="text-muted small">
                              {method.description}
                            </p>
                          </div>

                          <h6 className="mb-2">Steps:</h6>
                          <ol className="small">
                            {method.steps.map((step, idx) => (
                              <li key={idx} className="mb-1">
                                {step}
                              </li>
                            ))}
                          </ol>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* File Requirements and Best Practices */}
          <Row className="mb-4">
            <Col lg="6">
              <Card className="border-0 shadow-sm h-100">
                <CardBody className="p-4">
                  <h4 className="mb-4">
                    <i className="bx bx-requirements me-2"></i>
                    File Requirements
                  </h4>

                  <div className="row g-3">
                    {fileRequirements.map((req, index) => (
                      <div key={index} className="col-6">
                        <div className="p-3 rounded text-center border">
                          <i
                            className={`bx ${req.icon} fs-2 text-${req.color} mb-2`}
                          ></i>
                          <div className="small fw-bold">{req.requirement}</div>
                          <div className="small text-muted">{req.value}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardBody>
              </Card>
            </Col>

            <Col lg="6">
              <Card className="border-0 shadow-sm h-100">
                <CardBody className="p-4">
                  <h4 className="mb-4">
                    <i className="bx bx-star me-2"></i>
                    Best Practices
                  </h4>

                  {bestPractices.map((practice, index) => (
                    <div key={index} className="mb-3">
                      <div className="d-flex align-items-start mb-2">
                        <i
                          className={`bx ${practice.icon} fs-4 text-primary me-2 mt-1`}
                        ></i>
                        <div>
                          <h6 className="mb-1">{practice.title}</h6>
                          <p className="small text-muted mb-2">
                            {practice.description}
                          </p>
                        </div>
                      </div>
                      <ul className="small text-muted">
                        {practice.tips.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* Demo Upload */}
          <Row className="mb-4">
            <Col lg="12">
              <Card className="border-0 shadow-sm">
                <CardBody className="p-4">
                  <h4 className="mb-4">
                    <i className="bx bx-play-circle me-2"></i>
                    Try Upload Demo
                  </h4>

                  <div
                    className="text-center p-4 border rounded"
                    style={{ backgroundColor: "#f8f9fa" }}
                  >
                    <i className="bx bx-upload fs-1 text-muted mb-3"></i>
                    <h5 className="mb-3">Upload Area</h5>
                    <p className="text-muted mb-3">
                      Drag and drop your quittance files here or click to browse
                    </p>

                    {isUploading && (
                      <div className="mb-3">
                        <Progress value={uploadProgress} className="mb-2" />
                        <small className="text-muted">
                          Uploading... {uploadProgress}%
                        </small>
                      </div>
                    )}

                    <div className="d-flex justify-content-center gap-2">
                      <Button
                        color="primary"
                        onClick={togglemodal}
                        disabled={isUploading}
                      >
                        <i className="bx bx-upload me-2"></i>
                        Choose Files
                      </Button>
                      <Button
                        color="outline-secondary"
                        onClick={simulateUpload}
                        disabled={isUploading}
                      >
                        <i className="bx bx-folder me-2"></i>
                        Demo Upload
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* Common Issues */}
          <Row className="mb-4">
            <Col lg="12">
              <Card className="border-0 shadow-sm">
                <CardBody className="p-4">
                  <h4 className="mb-4">
                    <i className="bx bx-error-circle me-2"></i>
                    Common Issues & Solutions
                  </h4>

                  <Row>
                    {commonIssues.map((issue, index) => (
                      <Col key={index} lg="6" className="mb-3">
                        <div className="p-3 rounded border">
                          <div className="d-flex align-items-start">
                            <Badge color={issue.severity} className="me-2 mt-1">
                              <i className="bx bx-error-circle"></i>
                            </Badge>
                            <div>
                              <h6 className="mb-1">{issue.issue}</h6>
                              <p className="mb-0 small text-muted">
                                {issue.solution}
                              </p>
                            </div>
                          </div>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* Action Buttons */}
          <Row>
            <Col lg="12">
              <Card className="border-0 shadow-sm">
                <CardBody className="p-4 text-center">
                  <h5 className="mb-3">Ready to Upload?</h5>
                  <div className="d-flex justify-content-center gap-3">
                    <Link
                      to="/import-quittance"
                      className="btn btn-primary btn-lg"
                    >
                      <i className="bx bx-upload me-2"></i>
                      Start Upload
                    </Link>
                    <Link to="/quittance-list" className="btn btn-outline-primary">
                      <i className="bx bx-list-ul me-2"></i>
                      View Quittances
                    </Link>
                    <Link
                      to="/help-support"
                      className="btn btn-outline-secondary"
                    >
                      <i className="bx bx-help-circle me-2"></i>
                      More Help
                    </Link>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Upload Modal */}
      <Modal
        isOpen={modal}
        role="dialog"
        size="lg"
        autoFocus={true}
        centered
        id="verificationModal"
        toggle={togglemodal}
      >
        <div className="modal-content">
          <ModalHeader toggle={togglemodal}>Import Quittance</ModalHeader>
          <ModalBody>
            <div id="kyc-verify-wizard" className="wizard clearfix">
              <div className="steps clearfix">
                <ul>
                  <li
                    className={classnames({
                      current: activeTab === 1,
                    })}
                  >
                    <a
                      className={classnames({
                        active: activeTab === 1,
                      })}
                      onClick={() => {
                        toggleTab(1);
                      }}
                      disabled={!passedSteps.includes(1)}
                    >
                      <span className="number">1.</span>
                      Import Quittance
                    </a>
                  </li>
                </ul>
              </div>
              <div className="content clearfix">
                <div
                  className={classnames("tab-pane", {
                    active: activeTab === 1,
                  })}
                  id="doc-verification"
                >
                  <h5 className="font-size-14 mb-3">
                    Upload document file for a verification
                  </h5>
                  <Form>
                    <Row>
                      <Col lg="12">
                        <FormGroup className="mb-3">
                          <Label
                            htmlFor="company-select"
                            className="form-label"
                          >
                            Select Company
                          </Label>
                          <Input
                            type="select"
                            className="form-select"
                            id="company-select"
                            value={selectedCompany}
                            onChange={(e) => setSelectedCompany(e.target.value)}
                            disabled={loading}
                          >
                            <option value="">
                              {loading
                                ? "Loading companies..."
                                : "Choose a company..."}
                            </option>
                            {companies &&
                              companies.map((company) => (
                                <option key={company._id} value={company.nom}>
                                  {company.nom}
                                </option>
                              ))}
                          </Input>
                        </FormGroup>
                      </Col>
                    </Row>
                  </Form>
                  <div className="kyc-doc-verification mb-3">
                    <Dropzone
                      onDrop={(acceptedFiles) =>
                        handleAcceptedFiles(acceptedFiles)
                      }
                    >
                      {({ getRootProps, getInputProps }) => (
                        <div className="dropzone">
                          <div
                            className="dz-message needsclick"
                            {...getRootProps()}
                          >
                            <input {...getInputProps()} />
                            <div className="mb-3">
                              <i className="display-4 text-muted bx bxs-cloud-upload"></i>
                            </div>
                            <h4>Drop files here or click to upload.</h4>
                          </div>
                        </div>
                      )}
                    </Dropzone>
                    <div className="dropzone-previews mt-3" id="file-previews">
                      {selectedFiles.map((f, i) => {
                        return (
                          <Card
                            className="mt-1 mb-0 shadow-none border dz-processing dz-image-preview dz-success dz-complete"
                            key={i + "-file"}
                          >
                            <div className="p-2">
                              <Row className="align-items-center">
                                <Col className="col-auto">
                                  <img
                                    data-dz-thumbnail=""
                                    height="80"
                                    className="avatar-sm rounded bg-light"
                                    alt={f.name}
                                    src={f.preview}
                                  />
                                </Col>
                                <Col>
                                  <Link
                                    to="#"
                                    className="text-muted font-weight-bold"
                                  >
                                    {f.name}
                                  </Link>
                                  <p className="mb-0">
                                    <strong>{f.formattedSize}</strong>
                                  </p>
                                </Col>
                              </Row>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
              <div className="actions clearfix">
                <ul role="menu" aria-label="Pagination">
                  <li
                    className={
                      selectedCompany && selectedFiles.length > 0
                        ? "next"
                        : "next disabled"
                    }
                  >
                    <Button
                      color="primary"
                      className="align-items-center"
                      onClick={
                        selectedCompany && selectedFiles.length > 0
                          ? handleSend
                          : undefined
                      }
                      disabled={
                        !(selectedCompany && selectedFiles.length > 0) ||
                        loading
                      }
                      style={{ minWidth: 100 }}
                    >
                      {loading ? "Processing..." : "Send"}
                    </Button>
                  </li>
                </ul>
              </div>
            </div>
          </ModalBody>
        </div>
      </Modal>

      {/* Loading Modal */}
      <Modal isOpen={loading} centered backdrop="static" keyboard={false}>
        <div className="p-4" style={{ position: "relative", minHeight: 200 }}>
          <div className="text-center">
            {/* Animated Icon */}
            <div className="mb-4">
              <div className="position-relative d-inline-block">
                <i className="bx bx-file-doc fs-1 text-primary"></i>
                <div className="position-absolute top-0 start-100 translate-middle">
                  <div
                    className="spinner-border spinner-border-sm text-success"
                    role="status"
                  >
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Title */}
            <h4 className="text-primary mb-3">Processing Your Quittance</h4>

            {/* Progress Steps */}
            <div className="mb-4">
              <div className="d-flex justify-content-center align-items-center mb-3">
                <div
                  className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: 30, height: 30, fontSize: "14px" }}
                >
                  <i className="bx bx-check"></i>
                </div>
                <div
                  className="bg-success mx-2"
                  style={{ height: 2, width: 40 }}
                ></div>
                <div
                  className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: 30, height: 30, fontSize: "14px" }}
                >
                  <div
                    className="spinner-border spinner-border-sm"
                    role="status"
                  >
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
                <div
                  className="bg-light mx-2"
                  style={{ height: 2, width: 40 }}
                ></div>
                <div
                  className="bg-light text-muted rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: 30, height: 30, fontSize: "14px" }}
                >
                  <i className="bx bx-file"></i>
                </div>
              </div>

              <div className="d-flex justify-content-center text-muted small">
                <span className="me-4">Uploaded</span>
                <span className="me-4 text-primary">Processing</span>
                <span>Ready</span>
              </div>
            </div>

            {/* Processing Message */}
            <div className="mb-3">
              <p className="text-muted mb-2">
                Our AI is analyzing your document...
              </p>
              <div className="d-flex justify-content-center">
                <div
                  className="spinner-grow spinner-grow-sm text-primary me-2"
                  role="status"
                ></div>
                <div
                  className="spinner-grow spinner-grow-sm text-primary me-2"
                  role="status"
                  style={{ animationDelay: "0.2s" }}
                ></div>
                <div
                  className="spinner-grow spinner-grow-sm text-primary"
                  role="status"
                  style={{ animationDelay: "0.4s" }}
                ></div>
              </div>
            </div>

            {/* Estimated Time */}
            <div className="bg-light rounded p-3">
              <div className="d-flex align-items-center justify-content-center">
                <i className="bx bx-time text-warning me-2"></i>
                <span className="text-muted small">
                  Estimated time: 2-3 minutes
                </span>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </React.Fragment>
  );
};

export default UploadGuide;
