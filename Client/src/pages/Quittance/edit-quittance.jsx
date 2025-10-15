import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Button,
  Input,
  Form,
  FormGroup,
  Label,
  Badge,
} from "reactstrap";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

//Import Breadcrumb
import Breadcrumbs from "../../components/Common/Breadcrumb";

//Import Service
import QuittanceService from "../../services/quittanceService";

const EditQuittance = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [quittanceData, setQuittanceData] = useState(null);

  // Batch processing state
  const [batchResults, setBatchResults] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [totalFiles, setTotalFiles] = useState(0);
  const [successfulCount, setSuccessfulCount] = useState(0);
  const [failedCount, setFailedCount] = useState(0);

  //meta title
  document.title = "Edit Quittance";

  useEffect(() => {
    if (location.state?.quittanceData) {
      // Set batch processing data if available
      if (location.state.batchResults) {
        setBatchResults(location.state.batchResults);
        setCurrentIndex(location.state.currentIndex || 0);
        setTotalFiles(location.state.totalFiles || 0);
        setSuccessfulCount(location.state.successfulCount || 0);
        setFailedCount(location.state.failedCount || 0);

        // If we have batch results, fetch the actual quittance data from database
        if (location.state.batchResults[location.state.currentIndex || 0]) {
          fetchQuittanceDataFromBatch(
            location.state.batchResults[location.state.currentIndex || 0].id
          );
        } else {
          setQuittanceData(location.state.quittanceData);
        }
      } else {
        setQuittanceData(location.state.quittanceData);
      }
    } else if (id) {
      // If no state but we have an ID, fetch the quittance data
      fetchQuittanceData();
    } else {
      // If no data passed, redirect back to import page
      navigate("/import-quittance");
    }
  }, [location.state, navigate, id]);

  const fetchQuittanceDataFromBatch = async (quittanceId) => {
    try {
      setLoading(true);

      const response = await QuittanceService.getQuittanceById(quittanceId);

      // Get the quittance data from the response
      const quittanceData = response.quittance || response;

      // Ensure insurance period fields are properly set
      const formattedQuittance = {
        ...quittanceData,
        periode_assurance_debut: quittanceData.periode_assurance_debut || "",
        periode_assurance_fin: quittanceData.periode_assurance_fin || "",
      };

      const formattedData = {
        quittance: formattedQuittance,
        extractedData: QuittanceService.formatExtractedData(
          response.extractedData
        ),
        rawExtractedData:
          response.extractedData || response.quittance?.extractedData || {},
      };

      setQuittanceData(formattedData);
    } catch (error) {
      console.error("Error fetching quittance from batch:", error);
      console.error("Error details:", error.response?.data);

      toast.error(
        "Failed to load quittance data from batch. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchQuittanceData = async () => {
    try {
      setLoading(true);

      const response = await QuittanceService.getQuittanceById(id);

      // Get the quittance data from the response
      const quittanceData = response.quittance || response;

      // Ensure insurance period fields are properly set
      const formattedQuittance = {
        ...quittanceData,
        periode_assurance_debut: quittanceData.periode_assurance_debut || "",
        periode_assurance_fin: quittanceData.periode_assurance_fin || "",
      };

      const formattedData = {
        quittance: formattedQuittance,
        extractedData: QuittanceService.formatExtractedData(
          response.extractedData
        ),
        rawExtractedData:
          response.extractedData || response.quittance?.extractedData || {},
      };

      setQuittanceData(formattedData);
    } catch (error) {
      console.error("Error fetching quittance:", error);
      console.error("Error details:", error.response?.data);

      // Don't redirect immediately, show error and let user decide
      toast.error(
        "Failed to load quittance data. Please try again or go back to the list."
      );

      // Set a timeout to redirect after showing the error
      setTimeout(() => {
        navigate("/quittance-list");
      }, 3000);
    } finally {
      setLoading(false);
    }
  };

  // 1. Déclaration des variables de données
  const quittance = quittanceData?.quittance || quittanceData || {};
  const rawExtracted =
    quittanceData?.rawExtractedData || quittance.extractedData || {};

  // 2. Détection du type de quittance
  const isUpcarQuittance =
    rawExtracted?.immatriculation ||
    rawExtracted?.categorie_risque ||
    rawExtracted?.fpcsr ||
    rawExtracted?.assurance;

  // Pre-populate form fields with extracted data
  useEffect(() => {
    if (quittanceData && rawExtracted) {
      // Pre-populate basic fields with extracted data if they're empty
      const updatedData = { ...quittanceData };

      // Basic fields - use quittanceData structure
      if (!updatedData.code_quittance && rawExtracted.numero_quittance) {
        updatedData.code_quittance = rawExtracted.numero_quittance;
      }
      if (!updatedData.numero_contrat && rawExtracted.num_contrat) {
        updatedData.numero_contrat = rawExtracted.num_contrat;
      }
      if (!updatedData.assurance && rawExtracted.assurance) {
        updatedData.assurance = rawExtracted.assurance;
      }
      if (!updatedData.agence && rawExtracted.agence) {
        updatedData.agence = rawExtracted.agence;
      }
      if (!updatedData.souscripteur && rawExtracted.souscripteur) {
        updatedData.souscripteur = rawExtracted.souscripteur;
      }
      if (!updatedData.beneficiaire && rawExtracted.souscripteur) {
        updatedData.beneficiaire = rawExtracted.souscripteur;
      }
      if (!updatedData.prime_totale && rawExtracted.prime_totale) {
        updatedData.prime_totale = rawExtracted.prime_totale;
      }

      // Handle insurance period fields - update the quittance object
      if (!updatedData.quittance?.periode_assurance_debut) {
        updatedData.quittance = {
          ...updatedData.quittance,
          periode_assurance_debut:
            rawExtracted.periode_assurance?.date_debut ||
            rawExtracted["Periode d'assurance"]?.date_debut ||
            "",
        };
      }
      if (!updatedData.quittance?.periode_assurance_fin) {
        updatedData.quittance = {
          ...updatedData.quittance,
          periode_assurance_fin:
            rawExtracted.periode_assurance?.date_fin ||
            rawExtracted["Periode d'assurance"]?.date_fin ||
            "",
        };
      }

      // Set default values for currency and nature
      if (!updatedData.devise) {
        updatedData.devise = "DT";
      }
      if (!updatedData.nature) {
        updatedData.nature = "QUITTANCE TERME";
      }

      // Set default value for numero_aliment if not present in rawExtracted
      if (!rawExtracted.numero_aliment) {
        rawExtracted.numero_aliment = "N/A";
      }

      setQuittanceData(updatedData);
    }
  }, [quittanceData?.rawExtractedData]);

  const handleBasicInputChange = (field, value) => {
    setQuittanceData((prev) => {
      // If the field is an insurance period field, update the quittance object
      if (
        field === "periode_assurance_debut" ||
        field === "periode_assurance_fin"
      ) {
        return {
          ...prev,
          quittance: {
            ...prev.quittance,
            [field]: value,
          },
        };
      }

      // For other fields, update the root level
      return {
        ...prev,
        [field]: value,
      };
    });

    // Show a subtle toast for basic data changes
    toast.info(`Updated ${field}`, {
      position: "bottom-right",
      autoClose: 1000,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
    });
  };

  const handleRawExtractedDataChange = (field, value) => {
    setQuittanceData((prev) => ({
      ...prev,
      rawExtractedData: {
        ...prev.rawExtractedData,
        [field]: value,
      },
    }));

    // Show a subtle toast for data changes
    toast.info(`Updated ${field}`, {
      position: "bottom-right",
      autoClose: 1000,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
    });
  };

  // Navigation functions for batch processing
  const navigateToNextQuittance = async () => {
    if (batchResults && currentIndex < batchResults.length - 1) {
      const nextIndex = currentIndex + 1;
      const nextResult = batchResults[nextIndex];

      try {
        await fetchQuittanceDataFromBatch(nextResult.id);
        setCurrentIndex(nextIndex);
        toast.info(`Switched to file ${nextIndex + 1} of ${totalFiles}`);
      } catch (error) {
        console.error("Error fetching next quittance:", error);
        toast.error("Error loading next quittance");
      }
    }
  };

  const navigateToPreviousQuittance = async () => {
    if (batchResults && currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      const prevResult = batchResults[prevIndex];

      try {
        await fetchQuittanceDataFromBatch(prevResult.id);
        setCurrentIndex(prevIndex);
        toast.info(`Switched to file ${prevIndex + 1} of ${totalFiles}`);
      } catch (error) {
        console.error("Error fetching previous quittance:", error);
        toast.error("Error loading previous quittance");
      }
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Get the quittance ID from params or data
      let quittanceId = id;

      if (!quittanceId) {
        // Try different possible locations for the ID
        quittanceId =
          quittanceData?.quittance?._id ||
          quittanceData?.quittance?.id ||
          quittanceData?._id ||
          quittanceData?.id;
      }

      if (!quittanceId) {
        throw new Error(
          "Quittance ID not found. Please refresh the page and try again."
        );
      }

      // Call the validation service to update status to validated
      await QuittanceService.validateQuittance(quittanceId, rawExtracted);

      toast.success("Quittance validated successfully!");

      // If we're in batch mode and there are more files, navigate to next
      if (batchResults && currentIndex < batchResults.length - 1) {
        setTimeout(async () => {
          await navigateToNextQuittance();
        }, 1000);
      } else {
        // If no more files or not in batch mode, go to list
        setTimeout(() => {
          navigate("/quittance-list");
        }, 1500);
      }
    } catch (error) {
      console.error("Error validating quittance:", error);
      console.error("Error details:", error.response?.data);

      let errorMessage = "Error validating quittance data";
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

  const handleCancel = () => {
    toast.info("Changes cancelled. Returning to import page.");
    navigate("/import-quittance");
  };

  if (!quittanceData || loading) {
    return (
      <div className="page-content">
        <Container fluid>
          <div className="text-center">
            <h4>{loading ? "Loading quittance data..." : "Loading..."}</h4>
            {loading && (
              <div className="mt-3">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            )}
          </div>
        </Container>
      </div>
    );
  }

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumb */}
          <Breadcrumbs title="Quittance" breadcrumbItem="Edit Quittance" />

          <Row>
            <Col lg="12">
              <Card>
                <CardBody>
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                      <h4 className="mb-0">Edit Quittance Data</h4>
                      <Badge
                        color={isUpcarQuittance ? "info" : "primary"}
                        className="mt-2"
                      >
                        {isUpcarQuittance
                          ? "Carte Quittance"
                          : "Maghrebia Quittance"}
                      </Badge>

                      {/* Batch Navigation */}
                      {batchResults && totalFiles > 1 && (
                        <div className="mt-3">
                          <div className="d-flex align-items-center gap-2">
                            <Button
                              color="outline-primary"
                              size="sm"
                              onClick={navigateToPreviousQuittance}
                              disabled={currentIndex === 0}
                            >
                              <i className="mdi mdi-chevron-left"></i>
                              Previous
                            </Button>

                            <div className="bg-light rounded px-3 py-1">
                              <small className="text-muted">
                                File {currentIndex + 1} of {totalFiles}
                              </small>
                            </div>

                            <Button
                              color="outline-primary"
                              size="sm"
                              onClick={navigateToNextQuittance}
                              disabled={
                                currentIndex === batchResults.length - 1
                              }
                            >
                              Next
                              <i className="mdi mdi-chevron-right"></i>
                            </Button>

                            <div className="ms-3">
                              <Badge color="success" className="me-1">
                                {successfulCount} Success
                              </Badge>
                              {failedCount > 0 && (
                                <Badge color="danger">
                                  {failedCount} Failed
                                </Badge>
                              )}
                            </div>

                            <Button
                              color="outline-info"
                              size="sm"
                              onClick={() => {
                                const summary = batchResults
                                  .map(
                                    (result, index) =>
                                      `${index + 1}. ${
                                        result.code_quittance ||
                                        result.filename ||
                                        "N/A"
                                      } - Processed`
                                  )
                                  .join("\n");
                                alert(`Batch Summary:\n\n${summary}`);
                              }}
                            >
                              <i className="mdi mdi-list"></i>
                              Summary
                            </Button>
                          </div>

                          <div className="mt-2">
                            <small className="text-muted">
                              Current file: {quittance.code_quittance || "N/A"}
                            </small>
                          </div>
                        </div>
                      )}
                    </div>
                    <div>
                      {/* View Original Button */}
                      {quittance.imageUrl && (
                        <Button
                          color="info"
                          className="me-2"
                          onClick={() =>
                            window.open(quittance.imageUrl, "_blank")
                          }
                        >
                          <i className="mdi mdi-eye me-1"></i>
                          View Original
                        </Button>
                      )}
                      <Button
                        color="secondary"
                        className="me-2"
                        onClick={handleCancel}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                      <Button
                        color="primary"
                        onClick={handleSave}
                        disabled={loading}
                      >
                        {loading ? "Validating..." : "Validate & Save"}
                      </Button>
                    </div>
                  </div>

                  <Form>
                    {/* Basic Information */}
                    <Row>
                      <Col lg="12">
                        <h5 className="text-muted mb-3">Basic Information</h5>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="code_quittance">Quittance Code</Label>
                          <Input
                            type="text"
                            id="code_quittance"
                            value={
                              quittance.code_quittance ||
                              rawExtracted.numero_quittance ||
                              ""
                            }
                            onChange={(e) =>
                              handleBasicInputChange(
                                "code_quittance",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="numero_contrat">
                            Contract Number
                          </Label>
                          <Input
                            type="text"
                            id="numero_contrat"
                            value={
                              quittance.numero_contrat ||
                              rawExtracted.num_contrat ||
                              ""
                            }
                            onChange={(e) =>
                              handleBasicInputChange(
                                "numero_contrat",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="beneficiaire">Beneficiary</Label>
                          <Input
                            type="text"
                            id="beneficiaire"
                            value={
                              quittance.beneficiaire ||
                              rawExtracted.assure?.["nom et prenom"] ||
                              ""
                            }
                            onChange={(e) =>
                              handleBasicInputChange(
                                "beneficiaire",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                    </Row>

                    {/* Insurance Company Information */}
                    <Row>
                      <Col lg="12">
                        <h5 className="text-muted mb-3">
                          Insurance Company Information
                        </h5>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="assurance">Insurance Type</Label>
                          <Input
                            type="text"
                            id="assurance"
                            value={quittance.assurance || ""}
                            onChange={(e) =>
                              handleBasicInputChange(
                                "assurance",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="agence">Agency</Label>
                          <Input
                            type="text"
                            id="agence"
                            value={
                              quittance.agence || rawExtracted.agence || ""
                            }
                            onChange={(e) =>
                              handleBasicInputChange("agence", e.target.value)
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="souscripteur">Subscriber</Label>
                          <Input
                            type="text"
                            id="souscripteur"
                            value={
                              quittance.souscripteur ||
                              rawExtracted.assure?.["nom et prenom"] ||
                              ""
                            }
                            onChange={(e) =>
                              handleBasicInputChange(
                                "souscripteur",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                    </Row>

                    {/* Insurance Period Information */}
                    <Row>
                      <Col lg="12">
                        <h5 className="text-muted mb-3">
                          Insurance Period Information
                        </h5>
                      </Col>
                      <Col lg="6">
                        <FormGroup className="mb-3">
                          <Label htmlFor="periode_assurance_debut">
                            Start Date
                          </Label>
                          <Input
                            type="text"
                            id="periode_assurance_debut"
                            value={
                              quittance.periode_assurance_debut ||
                              rawExtracted.periode_assurance?.date_debut ||
                              rawExtracted["Periode d'assurance"]?.date_debut ||
                              ""
                            }
                            onChange={(e) =>
                              handleBasicInputChange(
                                "periode_assurance_debut",
                                e.target.value
                              )
                            }
                            placeholder="DD/MM/YYYY"
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup className="mb-3">
                          <Label htmlFor="periode_assurance_fin">
                            End Date
                          </Label>
                          <Input
                            type="text"
                            id="periode_assurance_fin"
                            value={
                              quittance.periode_assurance_fin ||
                              rawExtracted.periode_assurance?.date_fin ||
                              rawExtracted["Periode d'assurance"]?.date_fin ||
                              ""
                            }
                            onChange={(e) =>
                              handleBasicInputChange(
                                "periode_assurance_fin",
                                e.target.value
                              )
                            }
                            placeholder="DD/MM/YYYY"
                          />
                        </FormGroup>
                      </Col>
                    </Row>

                    {/* Financial Information */}
                    <Row>
                      <Col lg="12">
                        <h5 className="text-muted mb-3">
                          Financial Information
                        </h5>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="prime_totale">Total Premium</Label>
                          <Input
                            type="text"
                            id="prime_totale"
                            value={
                              quittance.prime_totale || rawExtracted.prime || ""
                            }
                            onChange={(e) =>
                              handleBasicInputChange(
                                "prime_totale",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="devise">Currency</Label>
                          <Input
                            type="text"
                            id="devise"
                            value={quittance.devise || "DT"}
                            onChange={(e) =>
                              handleBasicInputChange("devise", e.target.value)
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="nature">Nature</Label>
                          <Input
                            type="text"
                            id="nature"
                            value={quittance.nature || "QUITTANCE TERME"}
                            onChange={(e) =>
                              handleBasicInputChange("nature", e.target.value)
                            }
                          />
                        </FormGroup>
                      </Col>
                    </Row>

                    {/* Extracted Data - Contract Information */}
                    <Row>
                      <Col lg="12">
                        <h5 className="text-muted mb-3">
                          Extracted Contract Information
                        </h5>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="extracted_code">Code</Label>
                          <Input
                            type="text"
                            id="extracted_code"
                            value={rawExtracted.code || ""}
                            onChange={(e) =>
                              handleRawExtractedDataChange(
                                "code",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="extracted_risque">Risk Type</Label>
                          <Input
                            type="text"
                            id="extracted_risque"
                            value={rawExtracted.risque || ""}
                            onChange={(e) =>
                              handleRawExtractedDataChange(
                                "risque",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="extracted_prime">Prime Amount</Label>
                          <Input
                            type="text"
                            id="extracted_prime"
                            value={rawExtracted.prime || ""}
                            onChange={(e) =>
                              handleRawExtractedDataChange(
                                "prime",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                    </Row>

                    {/* Assured Information */}
                    <Row>
                      <Col lg="12">
                        <h5 className="text-muted mb-3">Assured Information</h5>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="assure_name">Assured Name</Label>
                          <Input
                            type="text"
                            id="assure_name"
                            value={
                              rawExtracted.assure?.["nom et prenom"] ||
                              rawExtracted.assure ||
                              ""
                            }
                            onChange={(e) =>
                              handleRawExtractedDataChange(
                                "assure.nom et prenom",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="assure_address">Address</Label>
                          <Input
                            type="text"
                            id="assure_address"
                            value={
                              rawExtracted.assure?.adresse ||
                              rawExtracted.adresse ||
                              ""
                            }
                            onChange={(e) =>
                              handleRawExtractedDataChange(
                                "assure.adresse",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="assure_postal">Postal Code</Label>
                          <Input
                            type="text"
                            id="assure_postal"
                            value={
                              rawExtracted.assure?.["code postal"] ||
                              rawExtracted.code_postal ||
                              ""
                            }
                            onChange={(e) =>
                              handleRawExtractedDataChange(
                                "assure.code postal",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                    </Row>

                    {/* Tax Information */}
                    <Row>
                      <Col lg="12">
                        <h5 className="text-muted mb-3">Tax Information</h5>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="taxe_taxe">Tax Amount</Label>
                          <Input
                            type="text"
                            id="taxe_taxe"
                            value={
                              rawExtracted.taxe?.taxe || rawExtracted.taxe || ""
                            }
                            onChange={(e) =>
                              handleRawExtractedDataChange(
                                "taxe.taxe",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="taxe_fg">FG Amount</Label>
                          <Input
                            type="text"
                            id="taxe_fg"
                            value={rawExtracted.taxe?.fg || ""}
                            onChange={(e) =>
                              handleRawExtractedDataChange(
                                "taxe.fg",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup className="mb-3">
                          <Label htmlFor="total_amount">Total Amount</Label>
                          <Input
                            type="text"
                            id="total_amount"
                            value={rawExtracted.total || ""}
                            onChange={(e) =>
                              handleRawExtractedDataChange(
                                "total",
                                e.target.value
                              )
                            }
                          />
                        </FormGroup>
                      </Col>
                    </Row>

                    {/* Image Link */}
                    {quittanceData.imageUrl && (
                      <Row>
                        <Col lg="12">
                          <h5 className="text-muted mb-3">Document Image</h5>
                          <div className="mb-3">
                            <a
                              href={quittanceData.imageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-outline-primary"
                            >
                              View Original Document
                            </a>
                          </div>
                        </Col>
                      </Row>
                    )}
                  </Form>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
      <ToastContainer />
    </React.Fragment>
  );
};

export default EditQuittance;
