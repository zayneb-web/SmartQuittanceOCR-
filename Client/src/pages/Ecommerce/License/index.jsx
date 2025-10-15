import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { isEmpty } from "lodash";
import "bootstrap/dist/css/bootstrap.min.css";
import TableContainer from "../../../components/Common/TableContainer";
import * as Yup from "yup";
import { useFormik } from "formik";
import Spinners from "../../../components/Common/Spinner";

//import components
import Breadcrumbs from "../../../components/Common/Breadcrumb";
import DeleteModal from "../../../components/Common/DeleteModal";

// Import API service
import {
  getAllLicenses,
  createLicense,
  updateLicense,
  deleteLicense,
  renewLicense,
} from "../../../services/licenseService";
import { getUserRole } from "../../../utils/permissions";

// Helper function to get user info
const getUserInfo = () => {
  try {
    const authUser = localStorage.getItem("authUser");
    if (authUser) {
      return JSON.parse(authUser);
    }
    return null;
  } catch (error) {
    console.error("Error getting user info:", error);
    return null;
  }
};

import LicenseModal from "./LicenseModal";

import {
  Button,
  Col,
  Row,
  UncontrolledTooltip,
  Modal,
  ModalHeader,
  ModalBody,
  Form,
  Input,
  FormFeedback,
  Label,
  Card,
  CardBody,
  FormGroup,
  Badge,
} from "reactstrap";
import { ToastContainer, toast } from "react-toastify";
import moment from "moment";

const License = () => {
  //meta title
  document.title = "Licenses | Skote - Vite React Admin & Dashboard Template";

  const [modal, setModal] = useState(false);
  const [modal1, setModal1] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [license, setLicense] = useState(null);
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allStatuses, setAllStatuses] = useState([]);
  const [currentFilter, setCurrentFilter] = useState("all");
  const [originalLicenses, setOriginalLicenses] = useState([]);

  // Filter licenses by status
  const filterByStatus = (status) => {
    if (status === "all" || currentFilter === status) {
      // Remove filter - show all licenses
      setLicenses(originalLicenses);
      setCurrentFilter("all");
    } else {
      // Apply filter
      const filtered = originalLicenses.filter(
        (license) => license.status === status
      );
      setLicenses(filtered);
      setCurrentFilter(status);
    }
  };

  // Get all unique statuses from licenses
  const getUniqueStatuses = (licensesData) => {
    const statuses = [
      ...new Set(licensesData.map((license) => license.status)),
    ];
    return statuses.sort();
  };

  // validation
  const validation = useFormik({
    // enableReinitialize : use this flag when initial values needs to be changed
    enableReinitialize: true,

    initialValues: {
      type: (license && license.type) || "",
      status: (license && license.status) || "",
      start_date: (license && license.start_date) || "",
      end_date: (license && license.end_date) || "",
      price: (license && license.price) || "",
      description: (license && license.description) || "",
      license_key: (license && license.license_key) || "",
      company_email: (license && license.company_email) || "",
    },
    validationSchema: Yup.object({
      type: Yup.string().required("Please Select License Type"),
      status: Yup.string().required("Please Select Status"),
      price: Yup.number()
        .positive("Price must be positive")
        .required("Please Enter Price"),
      description: Yup.string().required("Please Enter Description"),
      company_email: Yup.string()
        .email("Please Enter Valid Email")
        .required("Please Enter Company Email"),
      start_date: Yup.string().required("Please Select Start Date"),
      end_date: Yup.string().required("Please Select End Date"),
    }),
    onSubmit: async (values) => {
      try {
        if (isEdit) {
          const updateLicenseData = {
            id: license ? license.id : 0,
            type: values.type,
            status: values.status,
            price: values.price,
            description: values.description,
            stripe_checkout_id: values.stripe_checkout_id,
            stripe_payment_intent_id: values.stripe_payment_intent_id,
            mongo_company_id: values.mongo_company_id,
            verification_code: values.verification_code,
            licence_request_id: values.licence_request_id,
            start_date: values.start_date,
            end_date: values.end_date,
            license_key: values.license_key,
            company_email: values.company_email,
          };
          // update license via API
          await updateLicense(license.id, updateLicenseData);
          toast.success("License updated successfully!");
          validation.resetForm();
        } else {
          // Create new license
          const newLicenseData = {
            type: values.type,
            status: values.status,
            price: values.price,
            description: values.description,
            stripe_checkout_id: values.stripe_checkout_id,
            stripe_payment_intent_id: values.stripe_payment_intent_id,
            mongo_company_id: values.mongo_company_id,
            verification_code: values.verification_code,
            licence_request_id: values.licence_request_id,
            start_date: values.start_date,
            end_date: values.end_date,
            license_key: values.license_key,
            company_email: values.company_email,
          };
          await createLicense(newLicenseData);
          toast.success("License created successfully!");
          validation.resetForm();
        }
        toggle();
        fetchLicenses();
      } catch (error) {
        console.error("Error saving license:", error);
        toast.error("Error saving license. Please try again.");
      }
    },
  });
  const [transaction, setTransaction] = useState({});

  const toggleViewModal = () => setModal1(!modal1);

  // Fetch licenses from API
  const fetchLicenses = async () => {
    try {
      setLoading(true);
      const response = await getAllLicenses();
      // Frontend filtering based on user role and company/agency
      let filteredData = response.data || [];
      const userRole = getUserRole();
      const userInfo = getUserInfo();
      const userCompany = userInfo?.company;

      console.log("=== LICENSE DEBUG ===");
      console.log("User Role:", userRole);
      console.log("User Info:", userInfo);
      console.log("User Company:", userCompany);
      console.log("All Licenses:", response.data);
      console.log("License count:", response.data?.length);

      if (
        ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(userRole) &&
        userCompany
      ) {
        console.log("Filtering for COMPANY_MANAGER...");
        console.log("User Company:", userCompany);
        console.log("User Company Type:", typeof userCompany);

        // Extract company ID from the company object
        const userCompanyId =
          typeof userCompany === "object" ? userCompany._id : userCompany;
        console.log("User Company ID:", userCompanyId);
        console.log("User Company ID Type:", typeof userCompanyId);

        filteredData = response.data.filter((license) => {
          const licenseCompanyId = license.mongo_company_id?.toString();
          const userCompanyIdStr = userCompanyId.toString();

          console.log("License:", license.license_key);
          console.log("License Company ID:", licenseCompanyId);
          console.log("License Company Type:", typeof licenseCompanyId);
          console.log("User Company ID:", userCompanyIdStr);
          console.log("Match:", licenseCompanyId === userCompanyIdStr);

          return licenseCompanyId === userCompanyIdStr;
        });

        console.log("Filtered Licenses:", filteredData);
        console.log("Filtered count:", filteredData.length);
      } else if (userRole === "ADMIN_AGENCY" && userInfo?.agency) {
        filteredData = response.data.filter(
          (license) => license.mongo_agency_id === userInfo.agency.toString()
        );
      }

      setLicenses(filteredData);
      setOriginalLicenses(filteredData); // Store original data

      // Extract all unique statuses from the licenses
      const uniqueStatuses = getUniqueStatuses(response.data);
      setAllStatuses(uniqueStatuses);
      console.log("All available statuses:", uniqueStatuses);
    } catch (error) {
      console.error("Error fetching licenses:", error);
      toast.error("Error loading licenses. Please try again.");
      setLicenses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLicenses();
  }, []);

  useEffect(() => {
    setLicense(licenses);
  }, [licenses]);

  useEffect(() => {
    if (!isEmpty(licenses) && !!isEdit) {
      setLicense(licenses);
      setIsEdit(false);
    }
  }, [licenses]);

  const toggle = () => {
    if (modal) {
      setModal(false);
      setLicense(null);
    } else {
      setModal(true);
    }
  };

  const handleLicenseClick = (arg) => {
    const license = arg;
    setLicense({
      id: license.id,
      type: license.type,
      status: license.status,
      price: license.price,
      description: license.description,
      stripe_checkout_id: license.stripe_checkout_id,
      stripe_payment_intent_id: license.stripe_payment_intent_id,
      mongo_company_id: license.mongo_company_id,
      verification_code: license.verification_code,
      licence_request_id: license.licence_request_id,
      start_date: license.start_date,
      end_date: license.end_date,
      license_key: license.license_key,
      company_email: license.company_email,
    });

    setIsEdit(true);
    toggle();
  };

  //delete license
  const [deleteModal, setDeleteModal] = useState(false);

  const onClickDelete = (license) => {
    setLicense(license);
    setDeleteModal(true);
  };

  // Sort by date (newest/oldest)
  const sortByDate = (order) => {
    if (order === "newest") {
      const sorted = [...licenses].sort(
        (a, b) => new Date(b.start_date) - new Date(a.start_date)
      );
      setLicenses(sorted);
    } else if (order === "oldest") {
      const sorted = [...licenses].sort(
        (a, b) => new Date(a.start_date) - new Date(b.start_date)
      );
      setLicenses(sorted);
    } else {
      // Reset to original data
      fetchLicenses();
    }
  };



  const handleDeleteLicense = async () => {
    try {
      if (license && license.id) {
        await deleteLicense(license.id);
        toast.success("License deleted successfully!");
        setDeleteModal(false);
        setLicense("");
        // Refresh the data
        fetchLicenses();
      }
    } catch (error) {
      console.error("Error deleting license:", error);
      toast.error("Error deleting license. Please try again.");
    }
  };

  const handleRenewLicense = async (licenseId) => {
    try {
      await renewLicense(licenseId);
      toast.success("License renewal request created successfully!");
      // Refresh the data
      fetchLicenses();
    } catch (error) {
      console.error("Error renewing license:", error);
      toast.error("Error renewing license. Please try again.");
    }
  };

  const handleLicenseClicks = () => {
    setLicense("");
    setIsEdit(false);
    toggle();
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case "basic":
        return "Basic";
      case "professional":
        return "Professional";
      case "enterprise":
        return "Enterprise";
      default:
        return "Unknown";
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "pending":
        return "warning";
      case "paid":
        return "success";
      case "expired":
        return "danger";
      case "cancelled":
        return "secondary";
      case "pending_verification":
        return "info";
      default:
        return "info";
    }
  };

  const columns = useMemo(
    () => [
      {
        header: () => {
          return (
            <FormGroup check className="font-size-16">
              <Label check>
                <Input type="checkbox" id="checkAll" />
              </Label>
            </FormGroup>
          );
        },
        accessorKey: "id",
        cell: () => (
          <FormGroup check className="font-size-16">
            <Label check>
              <Input type="checkbox" id="checkAll" />
            </Label>
          </FormGroup>
        ),
        enableColumnFilter: false,
        enableSorting: true,
      },
      {
        header: "License Key",
        accessorKey: "license_key",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          return (
            <Link to="#" className="text-body fw-bold">
              {cellProps.row.original.license_key || "N/A"}
            </Link>
          );
        },
      },
      {
        header: "Company Email",
        accessorKey: "company_email",
        enableColumnFilter: false,
        enableSorting: true,
      },
      {
        header: "Type",
        accessorKey: "type",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          return (
            <Badge className="font-size-12 badge-soft-info">
              {getTypeLabel(cellProps.row.original.type)}
            </Badge>
          );
        },
      },
      {
        header: "Price",
        accessorKey: "price",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          return `$ ${cellProps.row.original.price}`;
        },
      },
      {
        header: "Status",
        accessorKey: "status",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const license = cellProps.row.original;
          const badgeClass = getStatusBadgeClass(license.status);
          return (
            <Badge className={`font-size-12 badge-soft-${badgeClass}`}>
              {license.status}
            </Badge>
          );
        },
      },
      {
        header: "Start Date",
        accessorKey: "start_date",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          return moment(cellProps.row.original.start_date).format(
            "DD MMM, YYYY"
          );
        },
      },
      {
        header: "End Date",
        accessorKey: "end_date",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          return moment(cellProps.row.original.end_date).format("DD MMM, YYYY");
        },
      },
      {
        header: "View Details",
        enableColumnFilter: false,
        enableSorting: false,
        cell: (cellProps) => {
          return (
            <Button
              type="button"
              color="primary"
              className="btn-sm btn-rounded"
              onClick={() => {
                const licenseData = cellProps.row.original;
                toggleViewModal(licenseData);
                setTransaction(cellProps.row.original);
              }}
            >
              View Details
            </Button>
          );
        },
      },
      {
        header: () => <span className="text-center w-100 d-block">Action</span>,
        accessorKey: "action",
        enableColumnFilter: false,
        enableSorting: false,
        cell: (cellProps) => {
          const license = cellProps.row.original;
          const isPaid =
            license.status === "paid" || license.status === "succeeded";

          return (
            <div className="d-flex gap-3 justify-content-center">
              {isPaid ? (
                <Link
                  to={`/invoices-detail/${license.id}`}
                  className="text-info"
                >
                  <i
                    className="mdi mdi-file-document font-size-18"
                    id="invoicetooltip"
                  />
                  <UncontrolledTooltip
                    placement="bottom"
                    target="invoicetooltip"
                    transition={{ timeout: 150 }}
                  >
                    View Invoice
                  </UncontrolledTooltip>
                </Link>
              ) : (
                <span className="text-muted">N/A</span>
              )}

              {license.status === "expired" ? (
                <span
                  style={{ cursor: "pointer" }}
                  onClick={() => handleRenewLicense(license.id)}
                  title="Renew"
                >
                  <i className="mdi mdi-account-convert-outline font-size-18 text-danger" />
                </span>
              ) : license.status === "cancelled" ? (
                <span title="Cancelled">
                  <i className="mdi mdi-account-cancel-outline font-size-18 text-secondary" />
                </span>
              ) : (
                <span title="Active/Valid">
                  <i className="mdi mdi-briefcase-check-outline font-size-18 text-secondary" />
                </span>
              )}

              {["SUPER_ADMIN_ABSHORE", "ADMIN_ABSHORE"].includes(
                getUserRole()
              ) && (
                <Link
                  to="#"
                  className="text-success"
                  onClick={() => {
                    const licenseData = cellProps.row.original;
                    handleLicenseClick(licenseData);
                  }}
                >
                  <i className="mdi mdi-pencil font-size-18" id="edittooltip" />
                  <UncontrolledTooltip
                    placement="top"
                    target="edittooltip"
                    transition={{ timeout: 150 }}
                  >
                    Edit
                  </UncontrolledTooltip>
                </Link>
              )}
              {["SUPER_ADMIN_ABSHORE", "ADMIN_ABSHORE"].includes(
                getUserRole()
              ) && (
                <Link
                  to="#"
                  className="text-danger"
                  onClick={() => {
                    const licenseData = cellProps.row.original;
                    onClickDelete(licenseData);
                  }}
                >
                  <i
                    className="mdi mdi-delete font-size-18"
                    id="deletetooltip"
                  />
                  <UncontrolledTooltip
                    placement="top"
                    target="deletetooltip"
                    transition={{ timeout: 150 }}
                  >
                    Delete
                  </UncontrolledTooltip>
                </Link>
              )}
            </div>
          );
        },
      },
    ],
    [handleLicenseClick, toggleViewModal]
  );

  return (
    <React.Fragment>
      <LicenseModal
        isOpen={modal1}
        toggle={toggleViewModal}
        transaction={transaction}
      />
      <DeleteModal
        show={deleteModal}
        onDeleteClick={handleDeleteLicense}
        onCloseClick={() => setDeleteModal(false)}
      />
      <div className="page-content">
        <div className="container-fluid">
          <Breadcrumbs title="License Management" breadcrumbItem="Licenses" />

          {/* Role-based info message */}
          {(() => {
            const userRole = getUserRole();
            if (
              [
                "COMPANY_MANAGER",
                "FINANCE_COMPANY_MANAGER",
                "ADMIN_AGENCY",
              ].includes(userRole)
            ) {
              return (
                <Row>
                  <Col xs="12">
                    <div className="alert alert-info" role="alert">
                      <i className="mdi mdi-information-outline me-2"></i>
                      You are viewing licenses filtered for your{" "}
                      {userRole === "ADMIN_AGENCY" ? "agency" : "company"}.
                      {licenses.length === 0 && !loading && (
                        <div className="mt-2">
                          <small className="text-muted">
                            No licenses found for your{" "}
                            {userRole === "ADMIN_AGENCY" ? "agency" : "company"}
                            .
                          </small>
                        </div>
                      )}
                    </div>
                  </Col>
                </Row>
              );
            }
            return null;
          })()}

          <Row>
            {loading ? (
              <Spinners setLoading={setLoading} />
            ) : (
              <Col xs="12">
                <Card>
                  <CardBody>
                    {/* Status Filter Buttons */}
                    {allStatuses.length > 0 && (
                      <div className="mb-3">
                        <h6 className="mb-2">Filter by Status:</h6>
                        <div className="d-flex flex-wrap gap-2">
                          <Button
                            color={
                              currentFilter === "all"
                                ? "primary"
                                : "outline-primary"
                            }
                            size="sm"
                            onClick={() => filterByStatus("all")}
                          >
                            All ({originalLicenses.length})
                          </Button>
                          {allStatuses.map((status) => (
                            <Button
                              key={status}
                              color={
                                currentFilter === status
                                  ? "primary"
                                  : "outline-primary"
                              }
                              size="sm"
                              onClick={() => filterByStatus(status)}
                            >
                              {status.charAt(0).toUpperCase() + status.slice(1)}{" "}
                              (
                              {
                                originalLicenses.filter(
                                  (l) => l.status === status
                                ).length
                              }
                              )
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    <TableContainer
                      columns={columns}
                      data={licenses || []}
                      isGlobalFilter={true}
                      isAddButton={[
                        "SUPER_ADMIN_ABSHORE",
                        "ADMIN_ABSHORE",
                      ].includes(getUserRole())}
                      isCustomPageSize={true}
                      handleUserClick={handleLicenseClicks}
                      isPagination={true}
                      SearchPlaceholder="Search licenses..."
                      buttonClass="btn btn-success btn-rounded waves-effect waves-light mb-2 me-2 addLicense-modal"
                      buttonName=" Add New License"
                      tableClass="align-middle table-nowrap dt-responsive nowrap w-100 table-check dataTable no-footer dtr-inline"
                      theadClass="table-light"
                      pagination="pagination"
                      paginationWrapper="dataTables_paginate paging_simple_numbers pagination-rounded"
                      rowClassName={(row) =>
                        row.original.status === "expired" ? "table-danger" : ""
                      }
                      sortByDate={sortByDate}
                    />
                  </CardBody>
                </Card>
              </Col>
            )}
          </Row>
          <Modal
            isOpen={modal}
            toggle={toggle}
            size="lg"
            centered
            className="modal-custom-spacing"
          >
            <ModalHeader toggle={toggle} tag="h4">
              {isEdit ? "Edit License" : "Add License"}
            </ModalHeader>
            <ModalBody>
              <Form
                onSubmit={(e) => {
                  e.preventDefault();
                  validation.handleSubmit();
                  return false;
                }}
              >
                <Row>
                  <Col md={6}>
                    <div className="mb-3">
                      <Label>Company Email</Label>
                      <Input
                        name="company_email"
                        type="email"
                        placeholder="Enter Company Email"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.company_email || ""}
                        invalid={
                          validation.touched.company_email &&
                          validation.errors.company_email
                            ? true
                            : false
                        }
                      />
                      {validation.touched.company_email &&
                      validation.errors.company_email ? (
                        <FormFeedback type="invalid">
                          {validation.errors.company_email}
                        </FormFeedback>
                      ) : null}
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="mb-3">
                      <Label>Mongo Company ID</Label>
                      <Input
                        name="mongo_company_id"
                        type="text"
                        placeholder="Enter Mongo Company ID"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.mongo_company_id || ""}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col md={4}>
                    <div className="mb-3">
                      <Label>License Type</Label>
                      <Input
                        name="type"
                        type="select"
                        className="form-select"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.type || ""}
                        disabled={isEdit}
                      >
                        <option value="basic">Basic</option>
                        <option value="professional">Professional</option>
                        <option value="enterprise">Enterprise</option>
                      </Input>
                      {validation.touched.type && validation.errors.type ? (
                        <FormFeedback type="invalid" className="d-block">
                          {validation.errors.type}
                        </FormFeedback>
                      ) : null}
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="mb-3">
                      <Label>Status</Label>
                      <Input
                        name="status"
                        type="select"
                        className="form-select"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.status || ""}
                        disabled={isEdit}
                      >
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                        <option value="expired">Expired</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="pending_verification">
                          Pending Verification
                        </option>
                      </Input>
                      {validation.touched.status && validation.errors.status ? (
                        <FormFeedback type="invalid" className="d-block">
                          {validation.errors.status}
                        </FormFeedback>
                      ) : null}
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="mb-3">
                      <Label>Price</Label>
                      <Input
                        name="price"
                        type="number"
                        placeholder="Enter Price"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.price || ""}
                        invalid={
                          validation.touched.price && validation.errors.price
                            ? true
                            : false
                        }
                        disabled={isEdit}
                      />
                      {validation.touched.price && validation.errors.price ? (
                        <FormFeedback type="invalid">
                          {validation.errors.price}
                        </FormFeedback>
                      ) : null}
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <div className="mb-3">
                      <Label>Start Date</Label>
                      <Input
                        name="start_date"
                        type="date"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={
                          validation.values.start_date
                            ? moment(validation.values.start_date).format(
                                "YYYY-MM-DD"
                              )
                            : ""
                        }
                        invalid={
                          validation.touched.start_date &&
                          validation.errors.start_date
                            ? true
                            : false
                        }
                      />
                      {validation.touched.start_date &&
                      validation.errors.start_date ? (
                        <FormFeedback type="invalid">
                          {validation.errors.start_date}
                        </FormFeedback>
                      ) : null}
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="mb-3">
                      <Label>End Date</Label>
                      <Input
                        name="end_date"
                        type="date"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={
                          validation.values.end_date
                            ? moment(validation.values.end_date).format(
                                "YYYY-MM-DD"
                              )
                            : ""
                        }
                        invalid={
                          validation.touched.end_date &&
                          validation.errors.end_date
                            ? true
                            : false
                        }
                      />
                      {validation.touched.end_date &&
                      validation.errors.end_date ? (
                        <FormFeedback type="invalid">
                          {validation.errors.end_date}
                        </FormFeedback>
                      ) : null}
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <div className="mb-3">
                      <Label>License Key</Label>
                      <Input
                        name="license_key"
                        type="text"
                        placeholder="Enter License Key"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.license_key || ""}
                      />
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="mb-3">
                      <Label>Stripe Payment Intent ID</Label>
                      <Input
                        name="stripe_payment_intent_id"
                        type="text"
                        placeholder="Enter Stripe Payment Intent ID"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.stripe_payment_intent_id || ""}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col md={12}>
                    <div className="mb-3">
                      <Label>Stripe Checkout ID</Label>
                      <Input
                        name="stripe_checkout_id"
                        type="text"
                        placeholder="Enter Stripe Checkout ID"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.stripe_checkout_id || ""}
                      />
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col md={12}>
                    <div className="mb-3">
                      <Label>Description</Label>
                      <Input
                        name="description"
                        type="textarea"
                        placeholder="Enter Description"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.description || ""}
                        invalid={
                          validation.touched.description &&
                          validation.errors.description
                            ? true
                            : false
                        }
                      />
                      {validation.touched.description &&
                      validation.errors.description ? (
                        <FormFeedback type="invalid">
                          {validation.errors.description}
                        </FormFeedback>
                      ) : null}
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col>
                    <div className="text-end">
                      <Button
                        color="success"
                        type="submit"
                        className="save-user"
                      >
                        Save
                      </Button>
                    </div>
                  </Col>
                </Row>
              </Form>
            </ModalBody>
          </Modal>
        </div>
      </div>
      <ToastContainer />
    </React.Fragment>
  );
};
License.propTypes = {
  preGlobalFilteredRows: PropTypes.any,
};

export default License;
