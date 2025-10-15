import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Modal,
  ModalHeader,
  ModalBody,
  TabContent,
  TabPane,
  NavItem,
  NavLink,
  Label,
  Button,
  Input,
  Form,
  FormGroup,
  Alert,
} from "reactstrap";
import classnames from "classnames";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

//Dropzone
import Dropzone from "react-dropzone";

//Import Breadcrumb
import Breadcrumbs from "../../components/Common/Breadcrumb";

//Import images
import verificationImg from "../../assets/images/verification-img.png";

//Import API
import { getCompanies } from "../../api/management";
import QuittanceService from "../../services/quittanceService";

// Import permissions
import { hasPermission } from "../../utils/permissions";

const ImportQuittance = () => {
  const navigate = useNavigate();

  //meta title
  document.title = "Import Quittance | Smart Quittance";

  const [modal, setModal] = useState(false);
  const [activeTab, setActiveTab] = useState(1);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState("");
  const [loading, setLoading] = useState(false);
  const [passedSteps, setPassedSteps] = useState([1]);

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

  // Check permissions AFTER all hooks
  if (!hasPermission("import-quittance")) {
    return (
      <div className="page-content">
        <Container fluid>
          <Alert color="danger">
            <h4>Access Denied</h4>
            <p>You don&apos;t have permission to access this page.</p>
            <Button color="primary" onClick={() => navigate("/dashboard")}>
              Go to Dashboard
            </Button>
          </Alert>
        </Container>
      </div>
    );
  }

  const handleSend = async () => {
    if (!selectedCompany || selectedFiles.length === 0) {
      alert("Please select a company and upload at least one file");
      return;
    }

    try {
      // Validate all files before upload
      selectedFiles.forEach((file) => {
        QuittanceService.validateFile(file);
      });

      setLoading(true);

      // Upload multiple quittances using the batch service
      const response = await QuittanceService.uploadQuittance(
        selectedFiles,
        selectedCompany
      );

      setModal(false);

      // Check if we have results from the batch processing
      if (response.savedQuittances && response.savedQuittances.length > 0) {
        const successfulResults = response.savedQuittances;
        const failedResults = response.failedQuittances || [];

        // Show summary message
        let message = `Batch processing completed: ${successfulResults.length} successful, ${failedResults.length} failed.`;
        toast.success(message);

        // If there are successful results, navigate to the first one's details
        if (successfulResults.length > 0) {
          const firstSuccess = successfulResults[0];

          // Create a temporary quittance object for navigation
          const tempQuittanceData = {
            id: firstSuccess.id, // Use the actual quittance ID from database
            quittance: {
              _id: firstSuccess.id,
              code_quittance: firstSuccess.code_quittance,
              status: "processed",
              uploadedAt: new Date().toISOString(),
              company: { nom: selectedCompany },
              periode_assurance_debut:
                firstSuccess.periode_assurance?.date_debut || "",
              periode_assurance_fin:
                firstSuccess.periode_assurance?.date_fin || "",
            },
            extractedData: {}, // Will be loaded from database
          };

          // Navigate to edit page with the first successful result
          navigate("/quittance-edit", {
            state: {
              quittanceData: tempQuittanceData,
              batchResults: successfulResults,
              currentIndex: 0,
              totalFiles: response.totalFiles || selectedFiles.length,
              successfulCount: successfulResults.length,
              failedCount: failedResults.length,
            },
          });
        } else {
          // If no successful results, go to quittance list
          navigate("/quittance-list", {
            state: {
              message:
                "Batch processing completed but no files were successfully processed.",
            },
          });
        }
      } else {
        // Fallback for old API response format
        toast.success(
          `Successfully uploaded ${selectedFiles.length} quittance(s). They are now being processed.`
        );

        navigate("/quittance-list", {
          state: {
            message: `Successfully uploaded ${selectedFiles.length} quittance(s). Check the list below to monitor their processing status.`,
          },
        });
      }
    } catch (error) {
      console.error("Error uploading quittances:", error);

      let errorMessage = "Error uploading quittances";
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <React.Fragment>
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
            <h4 className="text-primary mb-3">Processing Your Quittances</h4>

            {/* File Count Info */}
            <div className="mb-3">
              <div className="bg-light rounded p-2">
                <div className="d-flex align-items-center justify-content-center">
                  <i className="bx bx-file-multiple text-info me-2"></i>
                  <span className="text-muted small">
                    Processing {selectedFiles.length} file
                    {selectedFiles.length > 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            </div>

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
                Our AI is analyzing your documents in parallel...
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
                  Estimated time:{" "}
                  {selectedFiles.length > 1
                    ? `${Math.ceil(selectedFiles.length * 0.5)}-${Math.ceil(
                        selectedFiles.length * 1.5
                      )} minutes`
                    : "2-3 minutes"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Modal>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumb */}
          <Breadcrumbs title="Quittance" breadcrumbItem="Smart Quittance" />

          <Row className="justify-content-center mt-lg-5">
            <Col xl="5" sm="8">
              <Card>
                <CardBody>
                  <div className="text-center">
                    <Row className="justify-content-center">
                      <Col lg="10">
                        <h4 className="mt-4 fw-semibold">Smart Quittance</h4>
                        <p className="text-muted mt-3">
                          Smart Quittance is a platform that allows you to
                          create and manage your quittance.
                        </p>

                        <div className="mt-4">
                          {/* button triggers modal */}
                          <Button
                            type="button"
                            color="primary"
                            onClick={togglemodal}
                          >
                            Click here for Import Quittance
                          </Button>
                        </div>
                      </Col>
                    </Row>

                    <Row className="justify-content-center mt-5 mb-2">
                      <Col sm="6" xs="8">
                        <div>
                          <img
                            src={verificationImg}
                            alt=""
                            className="img-fluid"
                          />
                        </div>
                      </Col>
                    </Row>
                  </div>

                  {/* modal */}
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
                      <ModalHeader toggle={togglemodal}>
                        Import Quittance
                      </ModalHeader>
                      <ModalBody>
                        <div id="kyc-verify-wizard" className="wizard clearfix">
                          <div className="steps clearfix">
                            <ul>
                              <NavItem
                                className={classnames({
                                  current: activeTab === 1,
                                })}
                              >
                                <NavLink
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
                                </NavLink>
                              </NavItem>
                            </ul>
                          </div>
                          <div className="content clearfix">
                            <TabContent
                              activeTab={activeTab}
                              className="twitter-bs-wizard-tab-content"
                            >
                              <TabPane tabId={1} id="doc-verification">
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
                                          onChange={(e) =>
                                            setSelectedCompany(e.target.value)
                                          }
                                          disabled={loading}
                                        >
                                          <option value="">
                                            {loading
                                              ? "Loading companies..."
                                              : "Choose a company..."}
                                          </option>
                                          {companies &&
                                            companies.map((company) => (
                                              <option
                                                key={company._id}
                                                value={company.nom}
                                              >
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
                                          <h4>
                                            Drop files here or click to upload.
                                          </h4>
                                        </div>
                                      </div>
                                    )}
                                  </Dropzone>
                                  <div
                                    className="dropzone-previews mt-3"
                                    id="file-previews"
                                  >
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
                                                  <strong>
                                                    {f.formattedSize}
                                                  </strong>
                                                </p>
                                              </Col>
                                            </Row>
                                          </div>
                                        </Card>
                                      );
                                    })}
                                  </div>
                                </div>
                              </TabPane>
                            </TabContent>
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
                                      selectedCompany &&
                                      selectedFiles.length > 0
                                        ? handleSend
                                        : undefined
                                    }
                                    disabled={
                                      !(
                                        selectedCompany &&
                                        selectedFiles.length > 0
                                      ) || loading
                                    }
                                    style={{ minWidth: 100 }}
                                  >
                                    {loading ? "Processing..." : "Send"}
                                  </Button>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </ModalBody>
                    </div>
                  </Modal>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default ImportQuittance;
