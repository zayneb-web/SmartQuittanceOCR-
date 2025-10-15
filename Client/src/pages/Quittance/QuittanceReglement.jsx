import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Button,
  Alert,
  Spinner,
} from "reactstrap";
import { toast } from "react-toastify";
import moment from "moment";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// Import Breadcrumb
import Breadcrumbs from "../../components/Common/Breadcrumb";

// Import Service
import QuittanceService from "../../services/quittanceService";

// Import permissions
import { hasPermission } from "../../utils/permissions";

// Import logo
import abshoreLogo from "../../assets/images/abshore.png";

// Import print styles
import "../../assets/scss/_print-styles.scss";

const QuittanceReglement = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quittance, setQuittance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchQuittanceDetail();
  }, [id]);

  // Check permissions AFTER all hooks
  if (!hasPermission("quittance-detail")) {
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

  const fetchQuittanceDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await QuittanceService.getQuittanceById(id);

      // Extract the quittance object from the response
      const quittanceData = response.quittance || response;

      setQuittance(quittanceData);
    } catch (error) {
      console.error("Error fetching quittance detail:", error);
      setError("Failed to fetch quittance details");
      toast.error("Failed to fetch quittance details");
    } finally {
      setLoading(false);
    }
  };

  const printReglement = () => {
    window.print();
  };

  const downloadReglement = () => {
    const input = document.getElementById("reglement-pdf-content");
    if (!input) {
      toast.error("Reglement content not found!");
      return;
    }

    html2canvas(input, { scale: 2, useCORS: true })
      .then((canvas) => {
        const imgData = canvas.toDataURL("image/jpeg", 1.0);
        const pdf = new jsPDF("p", "mm", "a4");
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const imgProps = { width: canvas.width, height: canvas.height };
        if (!imgProps.width || !imgProps.height) {
          toast.error("Failed to capture reglement content. Please try again.");
          return;
        }

        // Add margins (20mm on all sides)
        const margin = 20;
        const contentWidth = pageWidth - 2 * margin;
        const contentHeight = pageHeight - 2 * margin;

        const pdfWidth = contentWidth;
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        let position = margin; // Start at margin
        let remainingHeight = pdfHeight;

        pdf.addImage(imgData, "JPEG", margin, position, pdfWidth, pdfHeight);

        while (remainingHeight > contentHeight) {
          position = position - contentHeight;
          pdf.addPage();
          pdf.addImage(imgData, "JPEG", margin, position, pdfWidth, pdfHeight);
          remainingHeight -= contentHeight;
        }

        const fileName = `Quittance_Reglement_${
          quittance?.code_quittance || id
        }_${moment().format("YYYY-MM-DD")}.pdf`;
        pdf.save(fileName);
        toast.success("Reglement downloaded successfully");
      })
      .catch((err) => {
        toast.error("Error generating PDF: " + err.message);
        console.error(err);
      });
  };

  const formatAmount = (amount) => {
    if (!amount || isNaN(amount)) return "0,00";
    return parseFloat(amount).toFixed(2).replace(".", ",");
  };

  const formatAmountInWords = (amount) => {
    if (!amount || isNaN(amount)) return "Zéro dinars";

    const number = parseFloat(amount);

    if (number === 0) return "Zéro dinars";

    let words = "";
    const integerPart = Math.floor(number);
    const decimalPart = Math.round((number - integerPart) * 100);

    if (integerPart > 0) {
      words = `${integerPart} dinars`;
    }

    if (decimalPart > 0) {
      words += ` et ${decimalPart} millimes`;
    }

    return words;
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
          <Alert color="danger">{error || "Quittance not found"}</Alert>
          <Button color="primary" onClick={() => navigate("/quittance-list")}>
            Back to List
          </Button>
        </Container>
      </div>
    );
  }

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs title="Quittance" breadcrumbItem="Règlement" />

          <Row>
            <Col lg="12">
              <Card>
                <CardBody>
                  <div id="reglement-pdf-content" className="print-content">
                    {/* Header */}
                    <div className="reglement-title mb-4">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="auth-logo">
                          <img
                            src={abshoreLogo}
                            alt="Abshore Logo"
                            height="40"
                          />
                        </div>
                        <div className="text-end">
                          <h4 className="font-size-16 mb-2">
                            Règlement N° {quittance.code_quittance || "N/A"}
                          </h4>
                        </div>
                      </div>
                    </div>
                    <hr className="my-4" />

                    {/* Main Title */}
                    <div className="text-center mb-4">
                      <div className="border border-dark p-3 d-inline-block">
                        <h3 className="mb-0 fw-bold">
                          MEMOIRE DE REGLEMENT N°{" "}
                          {quittance.code_quittance || "N/A"}
                        </h3>
                      </div>
                    </div>

                    {/* Beneficiary Information */}
                    <div className="text-center mb-4">
                      <h5 className="fw-bold mb-2">
                        {quittance.beneficiaire ||
                          quittance.extractedData?.assure ||
                          "Bénéficiaire"}
                      </h5>
                      <p className="text-muted mb-0">
                        {quittance.extractedData?.adresse ||
                          "Adresse du bénéficiaire"}
                      </p>
                      <p className="text-muted">
                        {quittance.extractedData?.code_postal &&
                          quittance.extractedData?.ville &&
                          `${quittance.extractedData.code_postal} ${quittance.extractedData.ville}`}
                      </p>
                    </div>

                    {/* "DOIT À" Section */}
                    <div className="text-center mb-4">
                      <div className="border border-dark p-2 d-inline-block">
                        <h5 className="mb-0 fw-bold">DOIT À</h5>
                      </div>
                    </div>

                    {/* Company Information */}
                    <div className="mb-4">
                      <div className="border rounded p-3 bg-light">
                        <h5 className="fw-bold text-primary mb-2">
                          {quittance.companyId?.nom || "Société d'assurance"}
                        </h5>
                        <p className="mb-2 fs-5">
                          <strong>LA SOMME DE :</strong>{" "}
                          <span className="text-success fw-bold">
                            {formatAmountInWords(quittance.prime_totale)} (
                            {formatAmount(quittance.prime_totale)}{" "}
                            {quittance.devise || "dinar"})
                          </span>
                        </p>
                        <p className="mb-0">
                          <strong>
                            POUR PRIME(S) D&apos;ASSURANCES CI-APRÈS
                            DÉTAILLÉE(S):
                          </strong>
                        </p>
                      </div>
                    </div>

                    {/* Premiums Table */}
                    <div className="table-responsive mb-4">
                      <table className="table table-bordered table-sm">
                        <thead className="table-dark">
                          <tr>
                            <th className="py-1">Quittance</th>
                            <th className="py-1">N° du contrat</th>
                            <th className="py-1">Compagnie</th>
                            <th className="py-1">Période</th>
                            <th className="py-1">Description de risque</th>
                            <th className="py-1">Prime totale</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="py-1">
                              {quittance.code_quittance || "N/A"}
                            </td>
                            <td className="py-1">
                              {quittance.numero_contrat || "N/A"}
                            </td>
                            <td className="py-1">
                              {quittance.companyId?.nom ||
                                quittance.assurance ||
                                "N/A"}
                            </td>
                            <td className="py-1">
                              {quittance.extractedData?.periode_assurance
                                ?.date_debut ? (
                                <>
                                  DU{" "}
                                  {
                                    quittance.extractedData.periode_assurance
                                      .date_debut
                                  }
                                  <br />
                                  AU{" "}
                                  {quittance.extractedData.periode_assurance
                                    .date_fin || "N/A"}
                                </>
                              ) : (
                                "N/A"
                              )}
                            </td>
                            <td className="py-1">
                              {quittance.extractedData?.categorie_risque ||
                                "N/A"}
                              <br />
                              {typeof quittance.extractedData?.assure ===
                              "string"
                                ? quittance.extractedData.assure
                                : quittance.extractedData?.assure
                                    ?.nom_et_prenom || "N/A"}
                            </td>
                            <td className="py-1">
                              {formatAmount(quittance.prime_totale)}{" "}
                              {quittance.devise || "dinar"}
                            </td>
                          </tr>
                          <tr className="table-success">
                            <td colSpan="5" className="text-end fw-bold py-1">
                              TOTAL GENERAL
                            </td>
                            <td className="fw-bold py-1">
                              {formatAmount(quittance.prime_totale)}{" "}
                              {quittance.devise || "dinar"}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Vehicle Information - Upcar Specific */}
                    {quittance.extractedData?.immatriculation && (
                      <div className="mb-4">
                        <div className="border rounded p-3 bg-light">
                          <h5 className="fw-bold mb-3">
                            <i className="bx bx-car me-2"></i>
                            Informations du Véhicule
                          </h5>
                          <div className="row">
                            <div className="col-md-3 mb-2">
                              <div className="border rounded p-2 bg-white">
                                <strong className="text-primary">
                                  Immatriculation:
                                </strong>
                                <br />
                                <span className="fw-bold">
                                  {quittance.extractedData.immatriculation}
                                </span>
                              </div>
                            </div>
                            <div className="col-md-3 mb-2">
                              <div className="border rounded p-2 bg-white">
                                <strong className="text-primary">
                                  Marque:
                                </strong>
                                <br />
                                <span className="fw-bold">
                                  {quittance.extractedData.marque}
                                </span>
                              </div>
                            </div>
                            <div className="col-md-3 mb-2">
                              <div className="border rounded p-2 bg-white">
                                <strong className="text-primary">Type:</strong>
                                <br />
                                <span className="fw-bold">
                                  {quittance.extractedData.type_vehicule}
                                </span>
                              </div>
                            </div>
                            <div className="col-md-3 mb-2">
                              <div className="border rounded p-2 bg-white">
                                <strong className="text-primary">
                                  Catégorie:
                                </strong>
                                <br />
                                <span className="fw-bold">
                                  {quittance.extractedData.categorie_risque}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Contract Details - Upcar Specific */}
                    {quittance.extractedData?.fractionnement && (
                      <div className="mb-4">
                        <div className="border rounded p-3 bg-light">
                          <h5 className="fw-bold mb-3">
                            <i className="bx bx-file-text me-2"></i>
                            Détails du Contrat
                          </h5>
                          <div className="row">
                            <div className="col-md-4">
                              <strong>Fractionnement:</strong>
                              <br />
                              {quittance.extractedData.fractionnement}
                            </div>
                            <div className="col-md-4">
                              <strong>Date d&apos;émission:</strong>
                              <br />
                              {quittance.extractedData.date_emission}
                            </div>
                            <div className="col-md-4">
                              <strong>Agence:</strong>
                              <br />
                              {quittance.extractedData.agence}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Detailed Financial Information - Upcar Specific */}
                    {quittance.extractedData?.prime_base && (
                      <div className="mb-4">
                        <div className="border rounded p-3 bg-light">
                          <h5 className="fw-bold mb-3">
                            <i className="bx bx-calculator me-2"></i>
                            Détail des Primes et Taxes
                          </h5>
                          <div className="table-responsive">
                            <table className="table table-sm table-bordered">
                              <tbody>
                                <tr>
                                  <td className="py-1">
                                    <strong>Prime de base:</strong>
                                  </td>
                                  <td className="py-1">
                                    {quittance.extractedData.prime_base ||
                                      "N/A"}
                                  </td>
                                  <td className="py-1">
                                    <strong>Prime annexe:</strong>
                                  </td>
                                  <td className="py-1">
                                    {quittance.extractedData.prime_annexe ||
                                      "N/A"}
                                  </td>
                                </tr>
                                <tr>
                                  <td className="py-1">
                                    <strong>Frais:</strong>
                                  </td>
                                  <td className="py-1">
                                    {quittance.extractedData.frais || "N/A"}
                                  </td>
                                  <td className="py-1">
                                    <strong>Taxe de base:</strong>
                                  </td>
                                  <td className="py-1">
                                    {quittance.extractedData.taxe_base || "N/A"}
                                  </td>
                                </tr>
                                <tr>
                                  <td className="py-1">
                                    <strong>Taxes annexes:</strong>
                                  </td>
                                  <td className="py-1">
                                    {quittance.extractedData.taxes_annexes ||
                                      "N/A"}
                                  </td>
                                  <td className="py-1">
                                    <strong>FPCSR:</strong>
                                  </td>
                                  <td className="py-1">
                                    {quittance.extractedData.fpcsr || "N/A"}
                                  </td>
                                </tr>
                                <tr>
                                  <td className="py-1">
                                    <strong>FPAC:</strong>
                                  </td>
                                  <td className="py-1">
                                    {quittance.extractedData.fpac || "N/A"}
                                  </td>
                                  <td className="py-1">
                                    <strong>FGA:</strong>
                                  </td>
                                  <td className="py-1">
                                    {quittance.extractedData.fga || "N/A"}
                                  </td>
                                </tr>
                                <tr className="table-warning">
                                  <td colSpan="3" className="py-1">
                                    <strong>PRIME TOTALE:</strong>
                                  </td>
                                  <td className="py-1">
                                    <strong>
                                      {quittance.extractedData.prime_totale ||
                                        "N/A"}
                                    </strong>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Legal Text */}
                    <div className="mb-3 legal-text">
                      <div className="border rounded p-2 bg-light">
                        <p className="small text-muted mb-1">
                          <strong>
                            Conformément à la loi des finances pour l&apos;Année
                            2018 :
                          </strong>
                        </p>
                        <p className="small text-muted mb-1">
                          Pour le renouvellement de votre contrat, veuillez
                          fournir les documents suivants :
                        </p>
                        <ul className="small text-muted mb-1">
                          <li>Attestation d&apos;Assurance</li>
                          <li>Carte d&apos;identité nationale</li>
                          <li>Attestation de visite technique du véhicule</li>
                        </ul>
                        <p className="small text-muted mb-1">
                          Veuillez joindre des photocopies de vos documents
                          valides.
                        </p>
                        <p className="small text-muted mb-1">
                          <strong>
                            Nous vous remercions pour votre compréhension.
                          </strong>
                        </p>
                        <p className="small text-muted mb-0">
                          <strong>
                            Veuillez procéder au règlement de ce mémoire de
                            règlement par l&apos;un des moyens suivants :
                          </strong>
                        </p>
                      </div>
                    </div>

                    {/* Signatures Section */}
                    <div
                      className="signatures-container mt-6 signatures-section"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        width: "100%",
                      }}
                    >
                      <div
                        className="signature-block"
                        style={{ width: "48%", textAlign: "center" }}
                      >
                        <div
                          className="border-top border-primary pt-2"
                          style={{ minHeight: "60px" }}
                        >
                          <p className="mb-1 small">
                            <strong>
                              Signature Souscripteur :{" "}
                              {quittance.souscripteur || "N/A"}
                            </strong>
                          </p>
                          <p className="text-muted small">
                            Date: {moment().format("DD/MM/YYYY")}
                          </p>
                        </div>
                      </div>
                      <div
                        className="signature-block"
                        style={{ width: "48%", textAlign: "center" }}
                      >
                        <div
                          className="border-top border-primary pt-2"
                          style={{ minHeight: "60px" }}
                        >
                          <p className="mb-1 small">
                            <strong>
                              Signature Bénéficiaire :{" "}
                              {quittance.beneficiaire || "N/A"}
                            </strong>
                          </p>
                          <p className="text-muted small">
                            Date: {moment().format("DD/MM/YYYY")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="d-print-none mt-4">
                    <div className="d-flex justify-content-between">
                      <Button
                        color="secondary"
                        onClick={() => navigate("/quittance-list")}
                      >
                        <i className="mdi mdi-arrow-left me-1"></i>
                        Back to List
                      </Button>
                      <div>
                        <Button
                          color="success"
                          onClick={printReglement}
                          className="me-2"
                        >
                          <i className="fa fa-print me-1"></i>
                          Print
                        </Button>
                        <Button color="primary" onClick={downloadReglement}>
                          <i className="fa fa-download me-1"></i>
                          Download PDF
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default QuittanceReglement;
