import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  CardHeader,
  Button,
  Badge,
  Spinner,
  Alert,
} from "reactstrap";
import { toast } from "react-toastify";

// Import Breadcrumb
import Breadcrumbs from "../../components/Common/Breadcrumb";

// Import Service
import QuittanceService from "../../services/quittanceService";

// Import permissions
import { hasPermission } from "../../utils/permissions";

const QuittanceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quittance, setQuittance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Meta title
  document.title = "Quittance Detail";

  useEffect(() => {
    fetchQuittanceDetail();
  }, [id]);

  // Check permissions AFTER all hooks
  if (!hasPermission("quittance-detail")) {
    return (
      <div className="page-content">
        <Container fluid>
          <Alert color="danger" transition={{ timeout: 150 }}>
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

  const fetchQuittanceDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await QuittanceService.getQuittanceById(id);
      setQuittance(data);
    } catch (error) {
      console.error("Error fetching quittance detail:", error);
      setError("Failed to fetch quittance details");
      toast.error("Failed to fetch quittance details");
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async () => {
    try {
      setLoading(true);

      // Call the retry API
      const response = await QuittanceService.retryQuittance(id);

      toast.success(response.message || "Retry initiated successfully");

      // Refresh the quittance data after a short delay
      setTimeout(async () => {
        await fetchQuittanceDetail();
      }, 2000);
    } catch (error) {
      console.error("Error retrying quittance:", error);
      let errorMessage = "Failed to retry quittance";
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

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this quittance?")) {
      try {
        await QuittanceService.deleteQuittance(id);
        toast.success("Quittance deleted successfully");
        navigate("/quittance-list");
      } catch (error) {
        console.error("Error deleting quittance:", error);
        toast.error("Failed to delete quittance");
      }
    }
  };

  const getStatusBadge = (status) => {
    const color = QuittanceService.getStatusColor(status);
    const text = QuittanceService.getStatusText(status);
    return <Badge color={color}>{text}</Badge>;
  };

  if (loading) {
    return (
      <div className="page-content">
        <Container fluid>
          <div
            className="d-flex justify-content-center align-items-center"
            style={{ minHeight: "400px" }}
          >
            <Spinner color="primary" />
          </div>
        </Container>
      </div>
    );
  }

  if (error || !quittance) {
    return (
      <div className="page-content">
        <Container fluid>
          <Alert color="danger" transition={{ timeout: 150 }}>
            {error || "Quittance not found"}
          </Alert>
          <Button color="primary" onClick={() => navigate("/quittance-list")}>
            Back to List
          </Button>
        </Container>
      </div>
    );
  }

  // Get the correct data structures from the API response
  const quittanceData = quittance.quittance || quittance;
  const extractedData =
    quittance.extractedData || quittanceData.extractedData || {};

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs title="Quittance" breadcrumbItem="Quittance Detail" />

          <Row>
            <Col lg="12">
              <Card>
                <CardHeader>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h4 className="card-title mb-0 text-primary">
                        Quittance Details -{" "}
                        {quittanceData.code_quittance || "N/A"}
                      </h4>
                    </div>
                    <div className="d-flex gap-2">
                      <Button
                        color="secondary"
                        onClick={() => navigate("/quittance-list")}
                      >
                        <i className="mdi mdi-arrow-left me-1"></i>
                        Back to List
                      </Button>
                      <Button
                        color="primary"
                        onClick={() =>
                          navigate(`/quittance/${id}`, {
                            state: {
                              quittanceData: {
                                quittance: {
                                  ...quittance.quittance,
                                  periode_assurance_debut:
                                    quittance.quittance
                                      .periode_assurance_debut || "",
                                  periode_assurance_fin:
                                    quittance.quittance.periode_assurance_fin ||
                                    "",
                                },
                                extractedData:
                                  quittance.quittance.extractedData || {},
                                rawExtractedData:
                                  quittance.quittance.extractedData || {},
                              },
                            },
                          })
                        }
                      >
                        <i className="mdi mdi-pencil me-1"></i>
                        Edit
                      </Button>
                      {quittanceData.status === "failed" && (
                        <Button
                          color="warning"
                          onClick={handleRetry}
                          className="me-2"
                          disabled={loading}
                        >
                          <i className="mdi mdi-refresh me-1"></i>
                          Retry
                        </Button>
                      )}
                      {quittanceData.status === "processing" && (
                        <Button color="info" className="me-2" disabled>
                          <i className="mdi mdi-loading mdi-spin me-1"></i>
                          Processing...
                        </Button>
                      )}
                      <Button color="danger" onClick={handleDelete}>
                        <i className="mdi mdi-delete me-1"></i>
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardBody>
                  <Row>
                    <Col lg="8">
                      <Row>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Status
                            </label>
                            <div>{getStatusBadge(quittanceData.status)}</div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Quittance Number
                            </label>
                            <div className="fw-bold text-primary">
                              {quittanceData.code_quittance || "N/A"}
                            </div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Contract Number
                            </label>
                            <div className="fw-bold">
                              {quittanceData.numero_contrat || "N/A"}
                            </div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small text-primary">
                              Company
                            </label>
                            <div className="fw-bold">
                              {quittanceData.companyId?.nom ||
                                quittanceData.company?.nom ||
                                "N/A"}
                            </div>
                          </div>
                        </Col>
                      </Row>

                      <Row>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Beneficiary
                            </label>
                            <div className="fw-bold">
                              {quittanceData.beneficiaire || "N/A"}
                            </div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Insurance Type
                            </label>
                            <div>{quittanceData.assurance || "N/A"}</div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Agency
                            </label>
                            <div>{quittanceData.agence || "N/A"}</div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Subscriber
                            </label>
                            <div>{quittanceData.souscripteur || "N/A"}</div>
                          </div>
                        </Col>
                      </Row>

                      <Row>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Insurance Period Start
                            </label>
                            <div className="fw-bold">
                              {quittanceData.periode_assurance_debut || "N/A"}
                            </div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Insurance Period End
                            </label>
                            <div className="fw-bold">
                              {quittanceData.periode_assurance_fin || "N/A"}
                            </div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Currency
                            </label>
                            <div>{quittanceData.devise || "N/A"}</div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Total Premium
                            </label>
                            <div className="h5 text-success mb-0">
                              {quittanceData.prime_totale
                                ? `${quittanceData.prime_totale} ${
                                    quittanceData.devise || "dinar"
                                  }`
                                : "N/A"}
                            </div>
                          </div>
                        </Col>
                      </Row>

                      {/* Additional Extracted Data */}
                      <Row>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Risk Type
                            </label>
                            <div className="fw-bold">
                              {extractedData.risque || "N/A"}
                            </div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Code
                            </label>
                            <div className="fw-bold">
                              {extractedData.code || "N/A"}
                            </div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Prime Amount
                            </label>
                            <div className="fw-bold">
                              {extractedData.prime || "N/A"}
                            </div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Tax Amount
                            </label>
                            <div className="fw-bold text-danger">
                              {extractedData.taxe?.taxe || "N/A"}
                            </div>
                          </div>
                        </Col>
                      </Row>

                      <Row>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              FG (Frais de Gestion)
                            </label>
                            <div className="fw-bold">
                              {extractedData.taxe?.fg || "N/A"}
                            </div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Total Amount
                            </label>
                            <div className="h6 text-success mb-0">
                              {extractedData.total || "N/A"}
                            </div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Assured Address
                            </label>
                            <div className="small">
                              {extractedData.assure?.adresse || "N/A"}
                            </div>
                          </div>
                        </Col>
                        <Col lg="3" md="6">
                          <div className="mb-3">
                            <label className="form-label text-muted small">
                              Postal Code
                            </label>
                            <div className="fw-bold">
                              {extractedData.assure?.["code postal"] || "N/A"}
                            </div>
                          </div>
                        </Col>
                      </Row>
                    </Col>

                    {/* Quittance Image - Right Side */}
                    <Col lg="4">
                      {quittanceData.imageUrl && (
                        <div className="text-center">
                          <img
                            src={quittanceData.imageUrl}
                            alt="Quittance"
                            className="img-fluid rounded shadow"
                            style={{ maxHeight: "400px", width: "100%" }}
                          />
                        </div>
                      )}
                    </Col>
                  </Row>

                  {/* Complete Quittance Information */}
                  <Row className="mb-4">
                    <Col lg="12">
                      <Card className="border">
                        <CardHeader className="bg-light">
                          <h4 className="card-title mb-0 text-primary fw-bold">
                            <i className="mdi mdi-database me-2"></i>
                            Complete Quittance Information
                          </h4>
                        </CardHeader>
                        <CardBody>
                          <Row>
                            {/* Document Information */}
                            <Col lg="6" className="mb-4">
                              <div className="border rounded p-3 h-100">
                                <h5 className="text-primary mb-3 fw-normal">
                                  <i className="mdi mdi-file-document me-2"></i>
                                  Document Information
                                </h5>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    ID
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData._id || "N/A"}
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Quittance Number
                                  </label>
                                  <div className="fw-bold text-primary">
                                    {quittanceData.code_quittance || "N/A"}
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Contract Number
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData.numero_contrat || "N/A"}
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Nature
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData.nature || "N/A"}
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Status
                                  </label>
                                  <div>
                                    {getStatusBadge(quittanceData.status)}
                                  </div>
                                </div>
                              </div>
                            </Col>

                            {/* Financial Information */}
                            <Col lg="6" className="mb-4">
                              <div className="border rounded p-3 h-100">
                                <h5 className="text-primary mb-3 fw-normal">
                                  <i className="mdi mdi-calculator me-2"></i>
                                  Financial Information
                                </h5>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Total Premium
                                  </label>
                                  <div className="h5 text-success mb-0">
                                    {quittanceData.prime_totale
                                      ? `${quittanceData.prime_totale} ${
                                          quittanceData.devise || "dinar"
                                        }`
                                      : "N/A"}
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Currency
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData.devise || "N/A"}
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Insurance Type
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData.assurance || "N/A"}
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Agency
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData.agence || "N/A"}
                                  </div>
                                </div>
                              </div>
                            </Col>

                            {/* Personal Information */}
                            <Col lg="6" className="mb-4">
                              <div className="border rounded p-3 h-100">
                                <h5 className="text-primary mb-3 fw-normal">
                                  <i className="mdi mdi-account me-2"></i>
                                  Personal Information
                                </h5>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Beneficiary
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData.beneficiaire || "N/A"}
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Subscriber
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData.souscripteur || "N/A"}
                                  </div>
                                </div>
                              </div>
                            </Col>

                            {/* System Information */}
                            <Col lg="6" className="mb-4">
                              <div className="border rounded p-3 h-100">
                                <h5 className="text-primary mb-3 fw-normal">
                                  <i className="mdi mdi-cog me-2"></i>
                                  System Information
                                </h5>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Uploaded At
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData.uploadedAt
                                      ? new Date(
                                          quittanceData.uploadedAt
                                        ).toLocaleString()
                                      : "N/A"}
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Created At
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData.createdAt
                                      ? new Date(
                                          quittanceData.createdAt
                                        ).toLocaleString()
                                      : "N/A"}
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Updated At
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData.updatedAt
                                      ? new Date(
                                          quittanceData.updatedAt
                                        ).toLocaleString()
                                      : "N/A"}
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="form-label text-muted small">
                                    Version
                                  </label>
                                  <div className="fw-bold">
                                    {quittanceData.__v || "N/A"}
                                  </div>
                                </div>
                              </div>
                            </Col>
                          </Row>
                        </CardBody>
                      </Card>
                    </Col>
                  </Row>

                  {/* Extracted Data */}
                  {extractedData && Object.keys(extractedData).length > 0 && (
                    <Row className="mb-4">
                      <Col lg="12">
                        <Card className="border">
                          <CardHeader className="bg-light">
                            <h4 className="card-title mb-0 text-primary fw-bold">
                              <i className="mdi mdi-file-document-outline me-2"></i>
                              Extracted Data
                            </h4>
                          </CardHeader>
                        </Card>
                      </Col>
                    </Row>
                  )}

                  {/* Error Information */}
                  {quittanceData.status === "failed" &&
                    quittanceData.errorMessage && (
                      <Row className="mb-4">
                        <Col lg="12">
                          <Alert
                            color="danger"
                            className="border"
                            transition={{ timeout: 150 }}
                          >
                            <h6 className="mb-2">
                              <i className="mdi mdi-alert-circle me-2"></i>
                              Error Details
                            </h6>
                            <p className="mb-0">{quittanceData.errorMessage}</p>
                          </Alert>
                        </Col>
                      </Row>
                    )}

                  {/* Timestamps */}
                  <Row className="mb-4">
                    <Col lg="12">
                      <Card className="border">
                        <CardHeader className="bg-light">
                          <h4 className="card-title mb-0 text-primary fw-bold">
                            <i className="mdi mdi-clock-outline me-2"></i>
                            Timestamps
                          </h4>
                        </CardHeader>
                        <CardBody>
                          <Row>
                            <Col lg="6">
                              <div className="mb-3">
                                <label className="form-label text-muted">
                                  Uploaded At
                                </label>
                                <div className="fw-bold">
                                  {new Date(
                                    quittanceData.uploadedAt
                                  ).toLocaleString()}
                                </div>
                              </div>
                            </Col>
                            <Col lg="6">
                              <div className="mb-3">
                                <label className="form-label text-muted">
                                  Last Updated
                                </label>
                                <div className="fw-bold">
                                  {new Date(
                                    quittanceData.updatedAt
                                  ).toLocaleString()}
                                </div>
                              </div>
                            </Col>
                          </Row>
                        </CardBody>
                      </Card>
                    </Col>
                  </Row>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default QuittanceDetail;
