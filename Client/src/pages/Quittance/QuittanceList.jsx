import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Table,
  Button,
  Badge,
  Input,
  FormGroup,
  Label,
  Pagination,
  PaginationItem,
  PaginationLink,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Alert,
} from "reactstrap";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import moment from "moment";

// Import Breadcrumb
import Breadcrumbs from "../../components/Common/Breadcrumb";

// Import Service
import QuittanceService from "../../services/quittanceService";

// Import permissions
import { hasPermission, getUserRole } from "../../utils/permissions";
import { getCompanies } from "../../api/management";

const QuittanceList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [quittances, setQuittances] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    itemsPerPage: 10,
  });
  const [filters, setFilters] = useState({
    status: "",
    nature: "",
    compagnie: "",
    souscripteur: "",
    devise: "",
    numero_quittance: "",
    numero_contrat: "",
    beneficiaire: "",
  });
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedQuittance, setSelectedQuittance] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [userRole, setUserRole] = useState(null);
  const [hasAccess, setHasAccess] = useState(false);

  // Show success message if coming from upload
  useEffect(() => {
    if (location.state?.message) {
      toast.success(location.state.message);
      // Clear the message from state
      navigate(location.pathname, { replace: true });
    }
  }, [location.state, location.pathname, navigate]);

  // Define functions first
  const fetchQuittances = async () => {
    try {
      setLoading(true);

      // Get the current user role from localStorage as a fallback
      const currentUserRole = userRole || getUserRole();

      console.log("Fetching quittances with user role:", currentUserRole);
      console.log("UserRole state:", userRole);
      console.log("Filters:", filters);
      console.log("Pagination:", pagination);

      const response = await QuittanceService.getQuittances(
        pagination.currentPage,
        pagination.itemsPerPage,
        filters,
        currentUserRole
      );

      console.log("API Response:", response);
      console.log("Quittances count:", response.quittances?.length || 0);

      setQuittances(response.quittances || []);
      setPagination((prev) => response.pagination || prev);
    } catch (error) {
      console.error("Error fetching quittances:", error);
      console.error("Error details:", error.response?.data);
      toast.error("Failed to fetch quittances");
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await getCompanies();
      setCompanies(response.data || []);
    } catch (error) {
      console.error("Error fetching companies:", error);
      setCompanies([]);
    }
  };

  // Initialize user role and permissions
  useEffect(() => {
    try {
      const role = getUserRole();
      console.log("🔍 QuittanceList - getUserRole() returned:", role);
      console.log(
        "🔍 QuittanceList - localStorage authUser:",
        localStorage.getItem("authUser")
      );
      setUserRole(role);

      const access = hasPermission("quittance-list", role);
      const isSuperAdmin = role === "SUPER_ADMIN_ABSHORE";
      const isAdminAbshore = role === "ADMIN_ABSHORE";
      const finalAccess = access || isSuperAdmin || isAdminAbshore;

      console.log("🔍 QuittanceList - Access check:", {
        access,
        isSuperAdmin,
        isAdminAbshore,
        finalAccess,
      });
      setHasAccess(finalAccess);
    } catch (error) {
      console.error("Error checking permissions:", error);
      setHasAccess(true); // Default to allowing access for safety
    }
  }, []);

  // Initial load when userRole is set
  useEffect(() => {
    if (userRole !== null) {
      fetchQuittances();
    }
  }, [userRole]);

  // Fetch when pagination or filters change
  useEffect(() => {
    if (userRole !== null) {
      fetchQuittances();
    }
  }, [pagination.currentPage, filters]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  // Debug: Log companies when they change
  useEffect(() => {
    console.log("Companies loaded:", companies);
  }, [companies]);

  // Check access permissions
  if (!hasAccess) {
    return (
      <div className="page-content">
        <Container fluid>
          <Alert color="danger" timeout={5000}>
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

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  };

  const handleDelete = async () => {
    if (!selectedQuittance) return;

    try {
      await QuittanceService.deleteQuittance(
        selectedQuittance._id || selectedQuittance.id
      );
      toast.success("Quittance deleted successfully");
      setDeleteModal(false);
      setSelectedQuittance(null);
      fetchQuittances();
    } catch (error) {
      console.error("Error deleting quittance:", error);
      toast.error("Failed to delete quittance");
    }
  };

  const handleRetry = async (quittanceId) => {
    try {
      setLoading(true);

      // Call the retry API
      const response = await QuittanceService.retryQuittance(quittanceId);

      toast.success(response.message || "Retry initiated successfully");

      // Refresh the quittance list after a short delay
      setTimeout(async () => {
        await fetchQuittances();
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

  const getStatusBadge = (status) => {
    const color = QuittanceService.getStatusColor(status);
    const text = QuittanceService.getStatusText(status);
    return <Badge color={color}>{text}</Badge>;
  };

  // Helper function to get company name with fallbacks
  const getCompanyName = (quittance) => {
    if (!quittance) {
      console.log("getCompanyName: No quittance provided");
      return "N/A";
    }

    // Log the quittance structure for debugging
    console.log("getCompanyName - Quittance data:", {
      quittanceId: quittance._id,
      companyId: quittance.companyId,
      company: quittance.company,
      companiesList: companies.length,
      companies: companies.map((c) => ({ id: c._id, nom: c.nom })),
    });

    // Log the full quittance object to see its structure
    console.log("Full quittance object:", quittance);
    console.log("Companies array:", companies);

    // Try direct access first
    if (quittance.companyId?.nom) {
      console.log(
        "Found company name in companyId.nom:",
        quittance.companyId.nom
      );
      return quittance.companyId.nom;
    }
    if (quittance.company?.nom) {
      console.log("Found company name in company.nom:", quittance.company.nom);
      return quittance.company.nom;
    }
    if (quittance.companyId?.name) {
      console.log(
        "Found company name in companyId.name:",
        quittance.companyId.name
      );
      return quittance.companyId.name;
    }
    if (quittance.company?.name) {
      console.log(
        "Found company name in company.name:",
        quittance.company.name
      );
      return quittance.company.name;
    }

    // Try to find company by ID in the companies list
    if (quittance.companyId) {
      const companyIdStr = quittance.companyId.toString();
      const foundCompany = companies.find((c) => c._id === companyIdStr);
      if (foundCompany?.nom) {
        console.log("Found company by ID lookup:", foundCompany.nom);
        return foundCompany.nom;
      }
    }

    // TODO: Remove this fallback once companyId is properly saved/retrieved
    // Fallback: Use user's company if quittance doesn't have companyId
    const authUser = JSON.parse(localStorage.getItem("authUser") || "{}");
    if (authUser.company) {
      const userCompany = companies.find((c) => c._id === authUser.company);
      if (userCompany?.nom) {
        console.log("Using user's company as fallback:", userCompany.nom);
        return userCompany.nom;
      }
    }

    console.log("getCompanyName: No company name found, returning N/A");
    return "N/A";
  };

  const exportToExcel = async () => {
    try {
      setLoading(true);

      // Fetch ALL quittances for export (not just current page)
      const currentUserRole = userRole || getUserRole();
      const response = await QuittanceService.getQuittances(
        1, // Start from page 1
        10000, // Large limit to get all quittances
        filters, // Apply current filters
        currentUserRole
      );

      const allQuittances = response.quittances || [];
      console.log("Exporting quittances:", allQuittances.length);
      console.log("Sample quittance data:", allQuittances[0]);
      console.log("Companies list:", companies);

      // Helper function to safely get nested data
      const getNestedValue = (obj, path, defaultValue = "N/A") => {
        try {
          return (
            path.split(".").reduce((current, key) => current?.[key], obj) ||
            defaultValue
          );
        } catch {
          return defaultValue;
        }
      };

      // Helper function to try multiple paths for data
      const getDataWithFallback = (obj, paths, defaultValue = "N/A") => {
        for (const path of paths) {
          const value = getNestedValue(obj, path);
          if (value && value !== "N/A") {
            return value;
          }
        }
        return defaultValue;
      };

      // Enhanced function to get company name with better fallbacks
      const getCompanyNameForExport = (quittance) => {
        if (!quittance) return "N/A";

        // Try multiple sources for company name
        const companyName =
          quittance.companyId?.nom ||
          quittance.company?.nom ||
          quittance.companyId?.name ||
          quittance.company?.name ||
          // Try to find company by ID in the companies list
          (quittance.companyId?._id
            ? companies.find((c) => c._id === quittance.companyId._id)?.nom
            : null) ||
          // Try to find company by ID string
          (quittance.companyId
            ? companies.find((c) => c._id === quittance.companyId.toString())
                ?.nom
            : null);

        console.log("Company name lookup for quittance:", {
          quittanceId: quittance._id,
          companyId: quittance.companyId,
          company: quittance.company,
          foundName: companyName,
          companiesList: companies.length,
        });

        return companyName || "N/A";
      };

      // Prepare data for export
      const exportData = allQuittances.map((quittance) => {
        // Format insurance period - try multiple sources
        let startDate = quittance.periode_assurance_debut;
        let endDate = quittance.periode_assurance_fin;

        if (!startDate || !endDate) {
          startDate = getNestedValue(
            quittance.extractedData,
            "periode_assurance.date_debut"
          );
          endDate = getNestedValue(
            quittance.extractedData,
            "periode_assurance.date_fin"
          );
        }

        if (!startDate || !endDate) {
          startDate = getNestedValue(
            quittance.extractedData,
            "Periode d'assurance.date_debut"
          );
          endDate = getNestedValue(
            quittance.extractedData,
            "Periode d'assurance.date_fin"
          );
        }

        const insurancePeriod =
          startDate && endDate && startDate !== "N/A" && endDate !== "N/A"
            ? `${startDate} - ${endDate}`
            : "N/A";

        return {
          "Numéro Quittance": quittance.code_quittance || "N/A",
          "Numéro Contrat": quittance.numero_contrat || "N/A",
          Bénéficiaire: quittance.beneficiaire || "N/A",
          Entreprise: getCompanyNameForExport(quittance),
          Agence: quittance.agence || "N/A",
          Assurance: quittance.assurance || "N/A",
          Souscripteur: quittance.souscripteur || "N/A",
          "Prime Totale": `${quittance.prime_totale || 0} ${
            quittance.devise || "dinar"
          }`,
          Statut: QuittanceService.getStatusText(quittance.status),
          "Date d'upload": moment(quittance.uploadedAt).format(
            "DD/MM/YYYY HH:mm"
          ),
          "Période Assurance": insurancePeriod,
          Risque: getDataWithFallback(quittance.extractedData, [
            "risque",
            "description_risque",
            "type_risque",
          ]),
          "Adresse Assuré": getDataWithFallback(quittance.extractedData, [
            "assure.adresse",
            "assure.address",
            "adresse",
            "address",
          ]),
          "Code Postal": getDataWithFallback(quittance.extractedData, [
            "assure.code_postal",
            "assure.postal_code",
            "code_postal",
            "postal_code",
          ]),
        };
      });

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Auto-size columns
      const columnWidths = [
        { wch: 15 }, // Numéro Quittance
        { wch: 15 }, // Numéro Contrat
        { wch: 20 }, // Bénéficiaire
        { wch: 20 }, // Entreprise
        { wch: 15 }, // Agence
        { wch: 15 }, // Assurance
        { wch: 20 }, // Souscripteur
        { wch: 15 }, // Prime Totale
        { wch: 12 }, // Statut
        { wch: 18 }, // Date d'upload
        { wch: 30 }, // Période Assurance
        { wch: 20 }, // Risque
        { wch: 30 }, // Adresse Assuré
        { wch: 12 }, // Code Postal
      ];
      worksheet["!cols"] = columnWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, "Quittances");

      // Generate filename
      const fileName = `Quittances_${moment().format("YYYY-MM-DD_HH-mm")}.xlsx`;

      // Save file
      XLSX.writeFile(workbook, fileName);
      toast.success(
        `Export Excel réussi ! ${allQuittances.length} quittances exportées.`
      );
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      toast.error("Erreur lors de l'export Excel");
    } finally {
      setLoading(false);
    }
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs title="Quittance" breadcrumbItem="Quittance List" />

          <Row>
            <Col lg="12">
              <Card>
                <CardBody>
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                      <h4 className="card-title mb-0">Quittance List</h4>
                      {userRole && (
                        <small className="text-muted">
                          Logged in as:{" "}
                          <span className="badge bg-primary">{userRole}</span>
                        </small>
                      )}
                    </div>
                    <div>
                      <Button
                        color="success"
                        onClick={exportToExcel}
                        className="me-2"
                      >
                        <i className="mdi mdi-file-excel me-1"></i>
                        Export Excel
                      </Button>
                      <Link to="/import-quittance">
                        <Button color="primary">
                          <i className="mdi mdi-plus me-1"></i>
                          Import Quittance
                        </Button>
                      </Link>
                    </div>
                  </div>

                  {/* Filters */}
                  <Row className="mb-3">
                    <Col md={2}>
                      <FormGroup>
                        <Label>Status</Label>
                        <Input
                          type="select"
                          value={filters.status}
                          onChange={(e) =>
                            handleFilterChange("status", e.target.value)
                          }
                        >
                          <option value="">All</option>
                          <option value="processed">Processed</option>
                          <option value="validated">Validated</option>
                          <option value="completed">Completed</option>
                          <option value="processing">Processing</option>
                          <option value="failed">Failed</option>
                        </Input>
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <Label>Company</Label>
                        <Input
                          type="select"
                          value={filters.compagnie}
                          onChange={(e) =>
                            handleFilterChange("compagnie", e.target.value)
                          }
                        >
                          <option value="">All Companies</option>
                          {companies.map((company) => (
                            <option key={company._id} value={company._id}>
                              {company.nom}
                            </option>
                          ))}
                        </Input>
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <Label>Quittance Number</Label>
                        <Input
                          type="text"
                          placeholder="Search by quittance number"
                          value={filters.numero_quittance}
                          onChange={(e) =>
                            handleFilterChange(
                              "numero_quittance",
                              e.target.value
                            )
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={2}>
                      <FormGroup>
                        <Label>Contract Number</Label>
                        <Input
                          type="text"
                          placeholder="Search by contract number"
                          value={filters.numero_contrat}
                          onChange={(e) =>
                            handleFilterChange("numero_contrat", e.target.value)
                          }
                        />
                      </FormGroup>
                    </Col>
                    <Col md={3}>
                      <FormGroup>
                        <Label>Beneficiary</Label>
                        <Input
                          type="text"
                          placeholder="Search by beneficiary"
                          value={filters.beneficiaire}
                          onChange={(e) =>
                            handleFilterChange("beneficiaire", e.target.value)
                          }
                        />
                      </FormGroup>
                    </Col>
                  </Row>

                  {/* Table */}
                  <div className="table-responsive">
                    <Table className="table-nowrap mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Quittance Number</th>
                          <th>Contract Number</th>
                          <th>Beneficiary</th>
                          <th>Company</th>
                          <th>Insurance</th>
                          <th>Premium</th>
                          <th>Insurance Period</th>
                          <th>Status</th>
                          <th>Uploaded At</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading ? (
                          <tr>
                            <td colSpan="10" className="text-center">
                              <div className="spinner-border" role="status">
                                <span className="visually-hidden">
                                  Loading...
                                </span>
                              </div>
                            </td>
                          </tr>
                        ) : quittances.length === 0 ? (
                          <tr>
                            <td colSpan="10" className="text-center">
                              No quittances found
                            </td>
                          </tr>
                        ) : (
                          quittances.map((quittance) => (
                            <tr key={quittance._id || quittance.id}>
                              <td>{quittance.code_quittance || "N/A"}</td>
                              <td>{quittance.numero_contrat || "N/A"}</td>
                              <td>{quittance.beneficiaire || "N/A"}</td>
                              <td>{getCompanyName(quittance)}</td>
                              <td>{quittance.assurance || "N/A"}</td>
                              <td>
                                {quittance.prime_totale
                                  ? `${quittance.prime_totale} ${
                                      quittance.devise || "dinar"
                                    }`
                                  : "N/A"}
                              </td>
                              <td>
                                {quittance.periode_assurance_debut &&
                                quittance.periode_assurance_fin
                                  ? `${quittance.periode_assurance_debut} - ${quittance.periode_assurance_fin}`
                                  : quittance.periode_assurance?.date_debut &&
                                    quittance.periode_assurance?.date_fin
                                  ? `${quittance.periode_assurance.date_debut} - ${quittance.periode_assurance.date_fin}`
                                  : "N/A"}
                              </td>
                              <td>{getStatusBadge(quittance.status)}</td>
                              <td>
                                {new Date(
                                  quittance.uploadedAt
                                ).toLocaleDateString()}
                              </td>
                              <td>
                                <div className="d-flex gap-2">
                                  <Button
                                    color="info"
                                    size="sm"
                                    onClick={() =>
                                      navigate(
                                        `/quittance-detail/${
                                          quittance._id || quittance.id
                                        }`
                                      )
                                    }
                                    title="View Details"
                                  >
                                    <i className="mdi mdi-eye"></i>
                                  </Button>
                                  {quittance.status === "processed" && (
                                    <Button
                                      color="primary"
                                      size="sm"
                                      onClick={() =>
                                        navigate(
                                          `/quittance/${
                                            quittance._id || quittance.id
                                          }`
                                        )
                                      }
                                      title="Validate & Edit"
                                    >
                                      <i className="mdi mdi-check-circle"></i>
                                    </Button>
                                  )}
                                  <Button
                                    color="success"
                                    size="sm"
                                    onClick={() =>
                                      navigate(
                                        `/quittance-reglement/${
                                          quittance._id || quittance.id
                                        }`
                                      )
                                    }
                                    title="Generate Règlement"
                                  >
                                    <i className="mdi mdi-file-document"></i>
                                  </Button>
                                  {quittance.status === "failed" && (
                                    <Button
                                      color="warning"
                                      size="sm"
                                      onClick={() =>
                                        handleRetry(
                                          quittance._id || quittance.id
                                        )
                                      }
                                      title="Retry Processing"
                                      disabled={loading}
                                    >
                                      <i className="mdi mdi-refresh"></i>
                                    </Button>
                                  )}
                                  {quittance.status === "processing" && (
                                    <Button
                                      color="info"
                                      size="sm"
                                      disabled
                                      title="Processing..."
                                    >
                                      <i className="mdi mdi-loading mdi-spin"></i>
                                    </Button>
                                  )}
                                  <Button
                                    color="danger"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedQuittance(quittance);
                                      setDeleteModal(true);
                                    }}
                                    title="Delete"
                                  >
                                    <i className="mdi mdi-delete"></i>
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <div className="d-flex justify-content-center mt-3">
                      <Pagination>
                        <PaginationItem disabled={pagination.currentPage === 1}>
                          <PaginationLink
                            previous
                            onClick={() =>
                              handlePageChange(pagination.currentPage - 1)
                            }
                          />
                        </PaginationItem>

                        {Array.from(
                          { length: pagination.totalPages },
                          (_, i) => i + 1
                        ).map((page) => (
                          <PaginationItem
                            key={page}
                            active={page === pagination.currentPage}
                          >
                            <PaginationLink
                              onClick={() => handlePageChange(page)}
                            >
                              {page}
                            </PaginationLink>
                          </PaginationItem>
                        ))}

                        <PaginationItem
                          disabled={
                            pagination.currentPage === pagination.totalPages
                          }
                        >
                          <PaginationLink
                            next
                            onClick={() =>
                              handlePageChange(pagination.currentPage + 1)
                            }
                          />
                        </PaginationItem>
                      </Pagination>
                    </div>
                  )}
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={deleteModal} toggle={() => setDeleteModal(!deleteModal)}>
        <ModalHeader toggle={() => setDeleteModal(!deleteModal)}>
          Confirm Delete
        </ModalHeader>
        <ModalBody>
          Are you sure you want to delete this quittance? This action cannot be
          undone.
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setDeleteModal(false)}>
            Cancel
          </Button>
          <Button color="danger" onClick={handleDelete}>
            Delete
          </Button>
        </ModalFooter>
      </Modal>
    </React.Fragment>
  );
};

export default QuittanceList;
