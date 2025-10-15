import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useRef,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";

import {
  Badge,
  Col,
  Container,
  Row,
  Card,
  CardBody,
  UncontrolledTooltip,
  Modal,
  ModalHeader,
  ModalBody,
  Form,
  Label,
  Input,
  FormFeedback,
} from "reactstrap";

import companies01 from "../../assets/images/companies/img-1.png";
import Breadcrumbs from "../../components/Common/Breadcrumb";
import DeleteModal from "../../components/Common/DeleteModal";

import { useSelector, useDispatch } from "react-redux";
import { createSelector } from "reselect";
import {
  fetchCompanies,
  updateCompany,
  createCompany,
  deleteCompany,
} from "../../store/companies/actions";

import Spinners from "../../components/Common/Spinner";
import TableContainer from "../../components/Common/TableContainer";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { handleFileUpload } from "../../api/management";
import {
  getUserById,
  getCompanyManagerById,
  getFinanceManagerById,
} from "../../api/management";
import { getUserRole } from "../../utils/permissions";

import PropTypes from "prop-types";

const CompanyStatus = ({ status }) => {
  switch (status) {
    case "Pending":
      return <Badge className="bg-warning"> {status} </Badge>;
    case "Active":
      return <Badge className="bg-success"> {status} </Badge>;
    case "Inactive":
      return <Badge className="bg-danger"> {status} </Badge>;
    default:
      return <Badge className="bg-success"> {status} </Badge>;
  }
};

CompanyStatus.propTypes = {
  status: PropTypes.string.isRequired,
};

const CompaniesList = () => {
  document.title = "List of companies | Dashboard Admin";

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userRole = getUserRole();

  const CompaniesProperties = createSelector(
    (state) => state.companies,
    (companies) => ({
      companies: companies.companies,
      loading: companies.loading,
      error: companies.error,
    })
  );

  const { companies, loading, error } = useSelector(CompaniesProperties);

  const [isLoading, setLoading] = useState(loading);
  const [modal, setModal] = useState(false);
  const [company, setCompany] = useState(null);
  const [companyData, setCompanyData] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [operationAttempted, setOperationAttempted] = useState(false);
  const [isProcessingTeams, setIsProcessingTeams] = useState(false);

  // Reference to track last processed companies to avoid duplicate processing
  const lastProcessedCompaniesRef = useRef(null);

  // Cache for user details to avoid repeated API calls
  const [userCache, setUserCache] = useState(new Map());

  // Function to fetch user details for manager IDs
  const fetchUserDetails = useCallback(
    async (userId) => {
      // Check cache first
      if (userCache.has(userId)) {
        return userCache.get(userId);
      }

      try {
        console.log("Fetching user details for ID:", userId);

        // Try different API endpoints to find the user
        let response;
        let apiUsed = "getUserById";

        try {
          response = await getUserById(userId);
          console.log("getUserById response:", response);
        } catch (error) {
          console.warn(
            "getUserById failed, trying getCompanyManagerById:",
            error
          );
          try {
            response = await getCompanyManagerById(userId);
            apiUsed = "getCompanyManagerById";
            console.log("getCompanyManagerById response:", response);
          } catch (error2) {
            console.warn(
              "getCompanyManagerById failed, trying getFinanceManagerById:",
              error2
            );
            response = await getFinanceManagerById(userId);
            apiUsed = "getFinanceManagerById";
            console.log("getFinanceManagerById response:", response);
          }
        }

        console.log(`User API response from ${apiUsed}:`, response);

        // Handle different response formats
        let userData;
        if (response && response.data) {
          userData = response.data.user || response.data || response;
        } else {
          userData = response;
        }

        console.log("Extracted user data:", userData);
        console.log("User fullName:", userData?.fullName);
        console.log("User email:", userData?.email);
        console.log("User role:", userData?.role);

        // Debug: Check if fullName is empty, null, or just whitespace
        if (!userData?.fullName || userData.fullName.trim() === "") {
          console.warn(`User ${userId} has empty fullName:`, {
            fullName: userData?.fullName,
            name: userData?.name,
            firstName: userData?.firstName,
            lastName: userData?.lastName,
            email: userData?.email,
          });
        }

        // Extract and clean the full name
        let displayName =
          userData.fullName || userData.name || userData.firstName;

        // If fullName is empty or just whitespace, try other options
        if (!displayName || displayName.trim() === "") {
          if (userData.firstName && userData.lastName) {
            displayName = `${userData.firstName} ${userData.lastName}`.trim();
          } else if (userData.firstName) {
            displayName = userData.firstName.trim();
          } else if (userData.lastName) {
            displayName = userData.lastName.trim();
          } else if (userData.email) {
            // Extract name from email (before @)
            displayName = userData.email.split("@")[0].replace(/[._]/g, " ");
          } else {
            displayName = "Unknown User";
          }
        }

        const userDetails = {
          _id: userData._id || userId,
          fullName: displayName.trim(),
          email: userData.email || "",
          photo:
            userData.photo || userData.avatar || userData.profilePicture || "",
          role: userData.role || "Manager",
          isActive: userData.isActive !== false, // Default to true unless explicitly false
        };

        // Cache the successful result
        setUserCache((prev) => new Map(prev).set(userId, userDetails));
        return userDetails;
      } catch (error) {
        console.error(`Error fetching user details for ID ${userId}:`, error);

        // Create fallback user data
        const fallbackUser = {
          _id: userId,
          fullName: "Unknown User",
          email: "",
          photo: "",
          role: "Manager",
          isInvalid: true, // Flag to indicate this is a fallback
        };

        // Cache the fallback to avoid repeated failed requests
        setUserCache((prev) => new Map(prev).set(userId, fallbackUser));
        return fallbackUser;
      }
    },
    [userCache]
  );

  // Function to process team members
  const processTeamMembers = useCallback(
    async (managers, financeManagers, companyId) => {
      // Only include company managers, not finance managers
      const managerIds = managers || [];

      if (managerIds.length === 0) {
        return [];
      }

      const teamMembers = [];

      for (let i = 0; i < managerIds.length; i++) {
        const memberId = managerIds[i];

        // Validate the member ID
        if (!memberId || typeof memberId !== "string") {
          console.warn(
            `Invalid manager ID at index ${i} for company ${companyId}:`,
            memberId
          );
          continue;
        }

        try {
          const userDetails = await fetchUserDetails(memberId);

          if (userDetails) {
            let displayName = userDetails.fullName;
            let statusIndicator = "";

            // Add status indicators based on user state
            if (userDetails.isInvalid) {
              statusIndicator = " (Data Unavailable)";
            } else if (!userDetails.isActive) {
              statusIndicator = " (Inactive)";
            }

            teamMembers.push({
              ...userDetails,
              uniqueId: `member-${companyId}-${i}`,
              role: "Company Manager",
              fullName: displayName + statusIndicator,
            });
          }
        } catch (error) {
          console.error(`Failed to process team member ${memberId}:`, error);
          // Continue with the next member instead of breaking the entire process
          continue;
        }
      }

      return teamMembers;
    },
    [fetchUserDetails]
  );

  const toggle = useCallback(() => {
    if (modal) {
      setModal(false);
      setCompany(null);
      setIsEdit(false);
    } else {
      setModal(true);
    }
  }, [modal]);

  const handleCompanyClick = useCallback(
    (arg) => {
      const companyData = arg;
      setCompany(companyData);
      setIsEdit(true);
      toggle();
    },
    [toggle]
  );

  const [deleteModal, setDeleteModal] = useState(false);
  const onClickDelete = useCallback((company) => {
    setCompany(company);
    setDeleteModal(true);
  }, []);

  const handleDeleteCompany = () => {
    if (company && company._id) {
      console.log("Deleting company:", company.nom, "with ID:", company._id);
      console.log("Full company object:", company);
      setDeleteModal(false);

      // First refresh the company list to get latest data
      dispatch(fetchCompanies())
        .then(() => {
          dispatch(deleteCompany(company._id))
            .then(() => {
              toast.success("Company deleted successfully!");
              dispatch(fetchCompanies());
            })
            .catch((error) => {
              console.error("Delete error:", error);
              if (
                error.message.includes("Entreprise non trouvée") ||
                error.message.includes("Company not found")
              ) {
                toast.warning(
                  "Company not found in database, refreshing list..."
                );
                // Refresh the list to remove stale data
                dispatch(fetchCompanies());
              } else {
                toast.error(error.message || "Failed to delete company");
              }
            })
            .finally(() => {
              setCompany(null);
            });
        })
        .catch(() => {
          // If refresh fails, still try to delete
          dispatch(deleteCompany(company._id))
            .then(() => {
              toast.success("Company deleted successfully!");
              dispatch(fetchCompanies());
            })
            .catch((error) => {
              console.error("Delete error:", error);
              if (error.message.includes("Entreprise non trouvée")) {
                toast.warning("Company was already deleted or doesn't exist");
                dispatch(fetchCompanies());
              } else {
                toast.error(error.message || "Failed to delete company");
              }
            })
            .finally(() => {
              setCompany(null);
            });
        });
    }
  };

  useEffect(() => {
    // Only fetch companies if user is not a company manager
    if (
      userRole !== "COMPANY_MANAGER" &&
      userRole !== "FINANCE_COMPANY_MANAGER"
    ) {
      dispatch(fetchCompanies());
    }
  }, [dispatch, userRole]);

  useEffect(() => {
    if (operationAttempted) {
      if (error && typeof error === "string") {
        toast.error(error);
      } else if (!error) {
        toast.success(
          isEdit
            ? "Entreprise mise à jour avec succès !"
            : "Entreprise ajoutée avec succès !"
        );
      }
      setOperationAttempted(false);
    }
  }, [error, operationAttempted, isEdit]);

  useEffect(() => {
    // Check if companies have changed since last processing
    const companiesChanged = companies !== lastProcessedCompaniesRef.current;

    if (
      companies &&
      companies.length > 0 &&
      !isProcessingTeams &&
      companiesChanged
    ) {
      console.log("Raw companies data:", companies);
      setIsProcessingTeams(true);
      lastProcessedCompaniesRef.current = companies;

      const processCompaniesWithTeam = async () => {
        const companiesWithTeam = [];

        try {
          for (const company of companies) {
            console.log(`Processing company ${company.nom}...`);
            console.log(`Company ${company.nom} managers:`, company.managers);
            console.log(
              `Company ${company.nom} financeManagers:`,
              company.financeManagers
            );

            const team = await processTeamMembers(
              company.managers,
              company.financeManagers,
              company._id
            );

            console.log(`Company ${company.nom} team processed:`, team);

            companiesWithTeam.push({
              ...company,
              team: team,
            });
          }

          console.log(
            "All companies processed with team data:",
            companiesWithTeam
          );
          setCompanyData(companiesWithTeam);
        } catch (error) {
          console.error("Error processing companies with team data:", error);
          // Fallback: set companies without team data to prevent complete failure
          setCompanyData(
            companies.map((company) => ({ ...company, team: [] }))
          );
        } finally {
          setIsProcessingTeams(false);
          setLoading(false);
        }
      };

      processCompaniesWithTeam();
    } else if (!companies || companies.length === 0) {
      setCompanyData([]);
      setLoading(false);
      lastProcessedCompaniesRef.current = null;
    }
  }, [companies, processTeamMembers, isProcessingTeams]);

  const handleCompanyClicks = () => {
    navigate("/companies-create");
  };

  const columns = useMemo(
    () => [
      {
        header: "#",
        accessorKey: "logo",
        cell: (cellProps) => (
          <div className="avatar-lg p-2 d-flex align-items-center justify-content-center">
            <img
              src={cellProps.row.original.logo || companies01}
              alt="Company Logo"
              className="img-fluid"
            />
          </div>
        ),
        enableColumnFilter: false,
      },
      {
        header: "Company",
        accessorKey: "nom",
        enableColumnFilter: false,
        cell: (cellProps) => {
          return (
            <React.Fragment>
              <h5 className="text-truncate font-size-14">
                <Link
                  to={`/companies-overview/${cellProps.row.original._id}`}
                  className="text-dark"
                >
                  {cellProps.row.original.nom}
                </Link>
              </h5>
              <p className="text-muted mb-0">{cellProps.row.original.email}</p>
            </React.Fragment>
          );
        },
      },
      {
        header: "Company's Email",
        accessorKey: "email",
        enableColumnFilter: false,
      },
      {
        header: "Due Date",
        accessorKey: "createdAt",
        enableColumnFilter: false,
        cell: (cellProps) => {
          const date = new Date(cellProps.row.original.createdAt);
          return date.toLocaleDateString();
        },
      },
      {
        header: "Phone Number",
        accessorKey: "telephone",
        enableColumnFilter: false,
      },
      {
        header: "Status",
        accessorKey: "status",
        enableColumnFilter: false,
        cell: (cellProps) => (
          <CompanyStatus status={cellProps.row.original.status} />
        ),
      },
      {
        header: "Team",
        accessorKey: "team",
        enableColumnFilter: false,
        cell: (cellProps) => {
          const team = cellProps.row.original.team || [];

          console.log(
            "Team data for company:",
            cellProps.row.original.nom,
            team
          );

          if (team.length === 0) {
            return (
              <div className="text-muted">
                <small>No team members</small>
              </div>
            );
          }

          return (
            <div className="avatar-group">
              {team.slice(0, 3).map((member, index) => (
                <div
                  className="avatar-group-item"
                  key={member.uniqueId || index}
                >
                  <UncontrolledTooltip
                    placement="top"
                    target={`team-member-${member.uniqueId || index}`}
                    transition={{ timeout: 150 }}
                  >
                    <div>
                      <strong>{member.fullName}</strong>
                      <br />
                      {member.role && <small>{member.role}</small>}
                      <br />
                      {member.email && <small>{member.email}</small>}
                      {member.isInvalid && (
                        <>
                          <br />
                          <small className="text-warning">
                            ⚠️ User data unavailable
                          </small>
                        </>
                      )}
                    </div>
                  </UncontrolledTooltip>
                  <Link
                    to={`/companymanager/${member._id}`}
                    className="d-inline-block"
                    id={`team-member-${member.uniqueId || index}`}
                  >
                    {member.photo && member.photo !== "" ? (
                      <img
                        src={member.photo}
                        className="rounded-circle avatar-xs"
                        alt={member.fullName}
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "inline-block";
                        }}
                      />
                    ) : null}
                    {(!member.photo || member.photo === "") && (
                      <div className="avatar-xs">
                        <span
                          className={`avatar-title rounded-circle ${
                            member.isInvalid ? "bg-warning" : "bg-primary"
                          } text-white font-size-12`}
                          style={{
                            display:
                              !member.photo || member.photo === ""
                                ? "inline-block"
                                : "none",
                          }}
                        >
                          {member.fullName &&
                          member.fullName !== "Unknown User" &&
                          !member.fullName.includes("Unknown")
                            ? member.fullName.charAt(0).toUpperCase()
                            : member.email
                            ? member.email.charAt(0).toUpperCase()
                            : "?"}
                        </span>
                      </div>
                    )}
                  </Link>
                </div>
              ))}
              {team.length > 3 && (
                <div className="avatar-group-item">
                  <UncontrolledTooltip
                    placement="top"
                    target={`team-more-${cellProps.row.original._id}`}
                    transition={{ timeout: 150 }}
                  >
                    +{team.length - 3} more members
                  </UncontrolledTooltip>
                  <div
                    className="avatar-xs"
                    id={`team-more-${cellProps.row.original._id}`}
                  >
                    <span className="avatar-title rounded-circle bg-secondary text-white font-size-12">
                      +{team.length - 3}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        },
      },
      {
        header: "Action",
        enableColumnFilter: false,
        enableSorting: false,
        cell: (cellProps) => {
          return (
            <ul className="list-unstyled hstack gap-1 mb-0">
              <li data-bs-toggle="tooltip" data-bs-placement="top" title="View">
                <Link
                  to={`/company/${cellProps.row.original._id}`}
                  className=" btn btn-sm btn-soft-primary"
                  id={`viewtooltip-${cellProps.row.original._id}`}
                >
                  <i className="mdi mdi-eye-outline" />
                </Link>
              </li>
              <UncontrolledTooltip
                placement="top"
                target={`viewtooltip-${cellProps.row.original._id}`}
                transition={{ timeout: 150 }}
              >
                View
              </UncontrolledTooltip>
              <li>
                <Link
                  to="#"
                  className="btn btn-sm btn-soft-info"
                  onClick={() => {
                    handleCompanyClick(cellProps.row.original);
                  }}
                  id={`edittooltip-${cellProps.row.original._id}`}
                >
                  <i className="mdi mdi-pencil-outline" />
                </Link>
                <UncontrolledTooltip
                  placement="top"
                  target={`edittooltip-${cellProps.row.original._id}`}
                  transition={{ timeout: 150 }}
                >
                  Edit
                </UncontrolledTooltip>
              </li>

              {/* Delete Action */}
              <li>
                <Link
                  to="#"
                  className="btn btn-sm btn-soft-danger"
                  onClick={() => {
                    onClickDelete(cellProps.row.original);
                  }}
                  id={`deletetooltip-${cellProps.row.original._id}`}
                >
                  <i className="mdi mdi-trash-can-outline" />
                </Link>
                <UncontrolledTooltip
                  placement="top"
                  target={`deletetooltip-${cellProps.row.original._id}`}
                  transition={{ timeout: 150 }}
                >
                  Delete
                </UncontrolledTooltip>
              </li>
            </ul>
          );
        },
      },
    ],
    [handleCompanyClick, onClickDelete]
  );

  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      nom: (company && company.nom) || "",
      email: (company && company.email) || "",
      telephone: (company && company.telephone) || "",
      status: (company && company.status) || "ACTIVE",
      statut: (company && company.statut) || "",
      address: {
        street: (company && company.address && company.address.street) || "",
        city: (company && company.address && company.address.city) || "",
        state: (company && company.address && company.address.state) || "",
        country: (company && company.address && company.address.country) || "",
        zipCode: (company && company.address && company.address.zipCode) || "",
      },
      contact: {
        email: (company && company.contact && company.contact.email) || "",
        phone: (company && company.contact && company.contact.phone) || "",
      },
      isActive: company
        ? company.isActive !== undefined
          ? company.isActive
          : true
        : true,
      logo: (company && company.logo) || "",
    },
    validationSchema: Yup.object({
      nom: Yup.string().required("Please Enter Company Name"),
      email: Yup.string()
        .email("Invalid email")
        .required("Please Enter Company Email"),
      telephone: Yup.string().required("Please Enter Phone Number"),
      status: Yup.string().required("Please Enter Status"),
      statut: Yup.string(),
      address: Yup.object({
        street: Yup.string(),
        city: Yup.string(),
        state: Yup.string(),
        country: Yup.string(),
        zipCode: Yup.string(),
      }),
      contact: Yup.object({
        email: Yup.string().email("Invalid contact email"),
        phone: Yup.string(),
      }),
      isActive: Yup.boolean(),
      logo: Yup.string().required("Please Upload Company Logo"),
    }),
    onSubmit: async (values) => {
      setOperationAttempted(true);
      try {
        if (isEdit) {
          const updateCompanyData = {
            _id: company ? company._id : "",
            ...values,
            isActive: values.isActive === "true" || values.isActive === true,
          };
          await dispatch(updateCompany(updateCompanyData));
        } else {
          const newCompany = {
            ...values,
            isActive: values.isActive === "true" || values.isActive === true,
          };
          await dispatch(createCompany(newCompany));
        }
        toggle();
      } catch (submitError) {
        console.error("Form submission error:", submitError);
      } finally {
        dispatch(fetchCompanies());
      }
    },
  });

  return (
    <React.Fragment>
      <DeleteModal
        show={deleteModal}
        onDeleteClick={handleDeleteCompany}
        onCloseClick={() => setDeleteModal(false)}
      />
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs title="Companies" breadcrumbItem="Liste des Companies" />
          <Row>
            <Col lg="12">
              <div>
                {isLoading ? (
                  <Spinners setLoading={setLoading} />
                ) : (
                  <Row>
                    <Col lg={12}>
                      <Card>
                        <CardBody>
                          <TableContainer
                            columns={columns}
                            data={companyData || []}
                            isGlobalFilter={true}
                            isAddButton={true}
                            isPagination={true}
                            isCustomPageSize={true}
                            handleUserClick={handleCompanyClicks}
                            SearchPlaceholder="Search a company..."
                            buttonClass="btn btn-info me-1"
                            buttonName="Add New Company"
                            tableClass="project-list-table align-middle table-nowrap dt-responsive nowrap w-100 table-borderless dataTable no-footer dtr-inline"
                            theadClass="table-light"
                            paginationWrapper="dataTables_paginate paging_simple_numbers pagination-rounded"
                            pagination="pagination"
                          />
                        </CardBody>
                      </Card>
                    </Col>
                  </Row>
                )}
              </div>
            </Col>
          </Row>
        </Container>
      </div>
      <Modal isOpen={modal} toggle={toggle}>
        <ModalHeader toggle={toggle} tag="h4">
          {isEdit ? "Edit Company" : "Add Company"}
        </ModalHeader>
        <ModalBody>
          <Form
            onSubmit={(e) => {
              e.preventDefault();
              validation.handleSubmit();
              return false;
            }}
          >
            <Row form>
              <Col xs={12}>
                <div className="mb-3">
                  <Label className="form-label">Company Name</Label>
                  <Input
                    name="nom"
                    type="text"
                    placeholder="Enter Company Name"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.nom || ""}
                    invalid={
                      validation.touched.nom && validation.errors.nom
                        ? true
                        : false
                    }
                  />
                  {validation.touched.nom && validation.errors.nom ? (
                    <FormFeedback type="invalid">
                      {validation.errors.nom}
                    </FormFeedback>
                  ) : null}
                </div>

                <div className="mb-3">
                  <Label className="form-label">Company Email</Label>
                  <Input
                    name="email"
                    type="email"
                    placeholder="Enter Company Email"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.email || ""}
                    invalid={
                      validation.touched.email && validation.errors.email
                        ? true
                        : false
                    }
                  />
                  {validation.touched.email && validation.errors.email ? (
                    <FormFeedback type="invalid">
                      {validation.errors.email}
                    </FormFeedback>
                  ) : null}
                </div>

                <div className="mb-3">
                  <Label className="form-label">Phone Number</Label>
                  <Input
                    name="telephone"
                    type="text"
                    placeholder="Enter Phone Number"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.telephone || ""}
                    invalid={
                      validation.touched.telephone &&
                      validation.errors.telephone
                        ? true
                        : false
                    }
                  />
                  {validation.touched.telephone &&
                  validation.errors.telephone ? (
                    <FormFeedback type="invalid">
                      {validation.errors.telephone}
                    </FormFeedback>
                  ) : null}
                </div>

                <div className="mb-3">
                  <Label className="form-label">Status</Label>
                  <Input
                    name="status"
                    type="select"
                    className="form-select"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.status || ""}
                    invalid={
                      validation.touched.status && validation.errors.status
                        ? true
                        : false
                    }
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="PENDING">Pending</option>
                  </Input>
                  {validation.touched.status && validation.errors.status ? (
                    <FormFeedback type="invalid">
                      {validation.errors.status}
                    </FormFeedback>
                  ) : null}
                </div>

                <div className="mb-3">
                  <Label className="form-label">Address</Label>
                  <Row>
                    <Col md={6}>
                      <Input
                        name="address.street"
                        type="text"
                        placeholder="Enter Street Address"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.address.street || ""}
                        invalid={
                          validation.touched.address?.street &&
                          validation.errors.address?.street
                            ? true
                            : false
                        }
                      />
                      {validation.touched.address?.street &&
                      validation.errors.address?.street ? (
                        <FormFeedback type="invalid">
                          {validation.errors.address.street}
                        </FormFeedback>
                      ) : null}
                    </Col>
                    <Col md={6}>
                      <Input
                        name="address.city"
                        type="text"
                        placeholder="Enter City"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.address.city || ""}
                        invalid={
                          validation.touched.address?.city &&
                          validation.errors.address?.city
                            ? true
                            : false
                        }
                      />
                      {validation.touched.address?.city &&
                      validation.errors.address?.city ? (
                        <FormFeedback type="invalid">
                          {validation.errors.address.city}
                        </FormFeedback>
                      ) : null}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col md={4}>
                      <Input
                        name="address.state"
                        type="text"
                        placeholder="Enter State/Province"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.address.state || ""}
                        invalid={
                          validation.touched.address?.state &&
                          validation.errors.address?.state
                            ? true
                            : false
                        }
                      />
                      {validation.touched.address?.state &&
                      validation.errors.address?.state ? (
                        <FormFeedback type="invalid">
                          {validation.errors.address.state}
                        </FormFeedback>
                      ) : null}
                    </Col>
                    <Col md={4}>
                      <Input
                        name="address.country"
                        type="text"
                        placeholder="Enter Country"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.address.country || ""}
                        invalid={
                          validation.touched.address?.country &&
                          validation.errors.address?.country
                            ? true
                            : false
                        }
                      />
                      {validation.touched.address?.country &&
                      validation.errors.address?.country ? (
                        <FormFeedback type="invalid">
                          {validation.errors.address.country}
                        </FormFeedback>
                      ) : null}
                    </Col>
                    <Col md={4}>
                      <Input
                        name="address.zipCode"
                        type="text"
                        placeholder="Enter ZIP Code"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.address.zipCode || ""}
                        invalid={
                          validation.touched.address?.zipCode &&
                          validation.errors.address?.zipCode
                            ? true
                            : false
                        }
                      />
                      {validation.touched.address?.zipCode &&
                      validation.errors.address?.zipCode ? (
                        <FormFeedback type="invalid">
                          {validation.errors.address.zipCode}
                        </FormFeedback>
                      ) : null}
                    </Col>
                  </Row>
                </div>

                <div className="mb-3">
                  <Label className="form-label">Company Logo</Label>
                  <Input
                    name="logo"
                    type="file"
                    accept="image/*"
                    onChange={async (event) => {
                      const file = event.target.files[0];
                      if (file) {
                        try {
                          const url = await handleFileUpload(file, "image");
                          validation.setFieldValue("logo", url);
                        } catch (err) {
                          console.error("Image upload failed:", err);
                          toast.error("Image upload failed");
                          validation.setFieldValue("logo", "");
                        }
                      } else {
                        validation.setFieldValue("logo", null);
                      }
                    }}
                    onBlur={validation.handleBlur}
                    invalid={
                      validation.touched.logo && validation.errors.logo
                        ? true
                        : false
                    }
                  />
                  {validation.touched.logo && validation.errors.logo ? (
                    <FormFeedback type="invalid">
                      {validation.errors.logo}
                    </FormFeedback>
                  ) : null}
                  {validation.values.logo &&
                    (validation.values.logo instanceof File ||
                      typeof validation.values.logo === "string") && (
                      <div className="mt-2">
                        <img
                          src={validation.values.logo}
                          alt="Logo Preview"
                          className="img-thumbnail"
                          style={{ maxWidth: "100px" }}
                        />
                      </div>
                    )}
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <div className="text-end">
                  <button type="submit" className="btn btn-success save-user">
                    {isEdit ? "Update" : "Add"}
                  </button>
                </div>
              </Col>
            </Row>
          </Form>
        </ModalBody>
      </Modal>

      {/* React Toastify Container */}
      <ToastContainer />
    </React.Fragment>
  );
};

export default CompaniesList;
