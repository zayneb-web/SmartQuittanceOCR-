import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import "bootstrap/dist/css/bootstrap.min.css";
import TableContainer from "../../../components/Common/TableContainer";

import Breadcrumbs from "../../../components/Common/Breadcrumb";
import DeleteModal from "../../../components/Common/DeleteModal";

import {
  fetchAgencies,
  deleteAgency,
  updateAgency,
} from "../../../store/agencies/actions";
import { fetchCompanies } from "../../../store/companies/actions";
import { getCompanyManagers } from "../../../api/management";

//redux
import { useSelector, useDispatch } from "react-redux";
import { createSelector } from "reselect";

import {
  Col,
  Row,
  UncontrolledTooltip,
  Card,
  CardBody,
  Badge,
  Modal,
  ModalHeader,
  ModalBody,
  Form,
  Label,
  Input,
  FormFeedback,
} from "reactstrap";
import Spinners from "../../../components/Common/Spinner";

// React Toastify
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AgencyList = () => {
  //meta title
  document.title = "Agencies List | Admin Dashboard";

  const [isEdit, setIsEdit] = useState(false);
  const [agency, setAgency] = useState(null);
  const [modal, setModal] = useState(false);
  const [operationAttempted, setOperationAttempted] = useState(false);
  const [companyManagers, setCompanyManagers] = useState([]);

  const dispatch = useDispatch();

  const AgencyProperties = createSelector(
    (state) => state.agencies,
    (agencyReducer) => ({
      agencies: agencyReducer.agencies,
      loading: agencyReducer.loading,
      error: agencyReducer.error,
    })
  );

  const CompaniesProperties = createSelector(
    (state) => state.companies,
    (companiesReducer) => ({
      companies: companiesReducer.companies,
      companiesLoading: companiesReducer.loading,
      companiesError: companiesReducer.error,
    })
  );

  const { agencies, loading, error } = useSelector(AgencyProperties);

  const { companies } = useSelector(CompaniesProperties);
  const [isLoading, setLoading] = useState(loading);

  useEffect(() => {
    dispatch(fetchAgencies());
    dispatch(fetchCompanies());

    // Fetch company managers
    const fetchCompanyManagers = async () => {
      try {
        const response = await getCompanyManagers();
        setCompanyManagers(response.data || []);
      } catch (error) {
        console.error("Error fetching company managers:", error);
        setCompanyManagers([]);
      }
    };

    fetchCompanyManagers();
  }, [dispatch]);

  useEffect(() => {
    if (operationAttempted) {
      if (error && typeof error === "string") {
        toast.error(error);
      } else if (!error) {
        toast.success("Agency updated successfully!");
      }
      setOperationAttempted(false);
    }
  }, [error, operationAttempted]);

  const toggle = () => {
    if (modal) {
      setModal(false);
      setAgency(null);
      setIsEdit(false);
    } else {
      setModal(true);
    }
  };

  const handleAgencyClick = (arg) => {
    const agency = arg;

    // Handle both populated and non-populated company
    const companyId =
      typeof agency.company === "object" &&
      agency.company !== null &&
      agency.company._id
        ? agency.company._id
        : agency.company;

    setAgency({
      _id: agency._id,
      name: agency.name,
      code: agency.code,
      address: agency.address,
      contact: agency.contact,
      status: agency.status,
      company: companyId, // Use company ID
    });
    setIsEdit(true);
    toggle();
  };

  const [deleteModal, setDeleteModal] = useState(false);

  const onClickDelete = (agency) => {
    setAgency(agency);
    setDeleteModal(true);
  };

  const handleDeleteAgency = () => {
    if (agency && agency._id) {
      setDeleteModal(false);
      dispatch(deleteAgency(agency._id))
        .then(() => {
          dispatch(fetchAgencies());
        })
        .catch(() => {
          dispatch(fetchAgencies());
        })
        .finally(() => {
          setAgency(null);
        });
    }
  };

  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: (agency && agency.name) || "",
      code: (agency && agency.code) || "",
      address: {
        street: (agency && agency.address?.street) || "",
        city: (agency && agency.address?.city) || "",
        state: (agency && agency.address?.state) || "",
        country: (agency && agency.address?.country) || "",
        zipCode: (agency && agency.address?.zipCode) || "",
      },
      contact: {
        email: (agency && agency.contact?.email) || "",
        phone: (agency && agency.contact?.phone) || "",
      },
      status: (agency && agency.status) || "ACTIVE",
      company: (agency && agency.company) || "",
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Please Enter Agency Name"),
      code: Yup.string().required("Please Enter Agency Code"),
      address: Yup.object({
        street: Yup.string().required("Please Enter Street"),
        city: Yup.string().required("Please Enter City"),
        state: Yup.string().required("Please Enter State"),
        country: Yup.string().required("Please Enter Country"),
        zipCode: Yup.string().required("Please Enter Zip Code"),
      }),
      contact: Yup.object({
        email: Yup.string()
          .email("Invalid email")
          .required("Please Enter Email"),
        phone: Yup.string().required("Please Enter Phone Number"),
      }),
      status: Yup.string().required("Please Enter Status"),
      company: Yup.string().required("Please Enter Company"),
    }),
    onSubmit: async (values) => {
      setOperationAttempted(true);
      try {
        if (isEdit) {
          const updateAgencyData = {
            _id: agency ? agency._id : "",
            ...values,
          };
          await dispatch(updateAgency(updateAgencyData))
            .then(() => {
              toast.success("Agency updated successfully!");
              dispatch(fetchAgencies());
            })
            .catch((error) => {
              console.error("Agency update failed:", error);
              const errorMessage =
                error.message ||
                error.response?.data?.message ||
                "An error occurred during update.";
              toast.error(errorMessage);
              dispatch(fetchAgencies());
            });
        }
        toggle();
      } catch (submitError) {
        console.error("Form submission error:", submitError);
        toast.error("An unexpected form submission error occurred.");
        dispatch(fetchAgencies());
      }
    },
  });

  const columns = useMemo(
    () => [
      {
        header: "Code",
        accessorKey: "code",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => cellProps.row.original?.code || "N/A",
      },
      {
        header: "Agency Name",
        accessorKey: "name",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => cellProps.row.original?.name || "N/A",
      },
      {
        header: "Address",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const address = cellProps.row.original?.address || {};
          return `${address.street || ""}, ${address.city || ""}, ${
            address.state || ""
          }, ${address.country || ""}`;
        },
      },
      {
        header: "Contact",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const contact = cellProps.row.original?.contact || {};
          return contact.email || "N/A";
        },
      },
      {
        header: "Phone",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const contact = cellProps.row.original?.contact || {};
          return contact.phone || "N/A";
        },
      },
      {
        header: "CompanyManager",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const agency = cellProps.row.original;

          // First, try to use the companyManager field directly from the agency
          if (agency.companyManager) {
            if (
              typeof agency.companyManager === "object" &&
              agency.companyManager.fullName
            ) {
              return agency.companyManager.fullName;
            }
            if (
              typeof agency.companyManager === "object" &&
              agency.companyManager.name
            ) {
              return agency.companyManager.name;
            }
          }

          // Fallback: Get company ID and match company manager by company ID
          const companyId =
            typeof agency.company === "object" &&
            agency.company !== null &&
            agency.company._id
              ? agency.company._id
              : agency.company;

          // Match company manager by company ID
          const manager = companyManagers.find((manager) => {
            if (!manager || !manager.company) return false;

            const managerCompanyId =
              typeof manager.company === "object" &&
              manager.company !== null &&
              manager.company._id
                ? manager.company._id
                : manager.company;
            return managerCompanyId === companyId;
          });

          return manager?.fullName || manager?.name || "N/A";
        },
      },
      {
        header: "Email's Manager",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const agency = cellProps.row.original;

          // First, try to use the companyManager field directly from the agency
          if (agency.companyManager) {
            if (
              typeof agency.companyManager === "object" &&
              agency.companyManager.email
            ) {
              return agency.companyManager.email;
            }
          }

          // Fallback: Get company ID and match company manager by company ID
          const companyId =
            typeof agency.company === "object" &&
            agency.company !== null &&
            agency.company._id
              ? agency.company._id
              : agency.company;

          // Match company manager by company ID
          const manager = companyManagers.find((manager) => {
            if (!manager || !manager.company) return false;

            const managerCompanyId =
              typeof manager.company === "object" &&
              manager.company !== null &&
              manager.company._id
                ? manager.company._id
                : manager.company;
            return managerCompanyId === companyId;
          });

          return manager?.email || "N/A";
        },
      },
      {
        header: "Company",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const agency = cellProps.row.original;

          // Handle both populated and non-populated company
          if (
            typeof agency.company === "object" &&
            agency.company !== null &&
            agency.company.nom
          ) {
            return agency.company.nom;
          }

          // If company is just an ID, find it in the companies array
          if (typeof agency.company === "string" && companies) {
            const company = companies.find((c) => c._id === agency.company);
            return company?.nom || "Unknown Company";
          }

          return "N/A";
        },
      },
      {
        header: "Status",
        accessorKey: "status",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const status = cellProps.row.original?.status;
          switch (status) {
            case "ACTIVE":
              return <Badge className="bg-success">Active</Badge>;
            case "INACTIVE":
              return <Badge className="bg-danger">Inactive</Badge>;
            default:
              return <Badge className="bg-warning">Pending</Badge>;
          }
        },
      },
      {
        header: "Action",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const agency = cellProps.row.original;
          if (!agency) return null;

          return (
            <ul className="list-unstyled hstack gap-1 mb-0">
              <li data-bs-toggle="tooltip" data-bs-placement="top" title="View">
                <Link
                  to={`/agency-overview/${agency._id}`}
                  className="btn btn-sm btn-soft-primary"
                  id={`viewtooltip-${agency._id}`}
                >
                  <i className="mdi mdi-eye-outline" />
                </Link>
              </li>
              <UncontrolledTooltip
                placement="top"
                target={`viewtooltip-${agency._id}`}
                transition={{ timeout: 150 }}
              >
                View
              </UncontrolledTooltip>

              <li>
                <Link
                  to="#"
                  className="btn btn-sm btn-soft-info"
                  onClick={() => handleAgencyClick(agency)}
                  id={`edittooltip-${agency._id}`}
                >
                  <i className="mdi mdi-pencil-outline" />
                  <UncontrolledTooltip
                    placement="top"
                    target={`edittooltip-${agency._id}`}
                    transition={{ timeout: 150 }}
                  >
                    Edit
                  </UncontrolledTooltip>
                </Link>
              </li>

              <li>
                <Link
                  to="#"
                  className="btn btn-sm btn-soft-danger"
                  onClick={() => onClickDelete(agency)}
                  id={`deletetooltip-${agency._id}`}
                >
                  <i className="mdi mdi-delete-outline" />
                  <UncontrolledTooltip
                    placement="top"
                    target={`deletetooltip-${agency._id}`}
                    transition={{ timeout: 150 }}
                  >
                    Delete
                  </UncontrolledTooltip>
                </Link>
              </li>
            </ul>
          );
        },
      },
    ],
    [companyManagers]
  );

  return (
    <React.Fragment>
      <DeleteModal
        show={deleteModal}
        onDeleteClick={handleDeleteAgency}
        onCloseClick={() => setDeleteModal(false)}
      />
      <div className="page-content">
        <div className="container-fluid">
          <Breadcrumbs title="Agencies" breadcrumbItem="Agencies List" />
          {isLoading ? (
            <Spinners setLoading={setLoading} />
          ) : (
            <Row>
              <Col lg="12">
                <Card>
                  <CardBody className="border-bottom">
                    <div className="d-flex align-items-center">
                      <h5 className="mb-0 card-title flex-grow-1">
                        Agencies List
                      </h5>
                      <div className="flex-shrink-0">
                        <Link
                          to="/agency-create"
                          className="btn btn-warning me-1"
                        >
                          Add New Agency
                        </Link>
                        <Link
                          to="#!"
                          className="btn btn-light me-1"
                          onClick={() => dispatch(fetchAgencies())}
                        >
                          <i className="mdi mdi-refresh"></i>
                        </Link>
                      </div>
                    </div>
                  </CardBody>
                  <CardBody>
                    <TableContainer
                      columns={columns}
                      data={agencies || []}
                      isCustomPageSize={true}
                      isGlobalFilter={true}
                      isAgencyListGlobalFilter={true}
                      isPagination={true}
                      SearchPlaceholder="Search for ..."
                      tableClass="align-middle table-nowrap dt-responsive nowrap w-100 table-check dataTable no-footer dtr-inline mt-4 border-top"
                      pagination="pagination"
                      paginationWrapper="dataTables_paginate paging_simple_numbers pagination-rounded"
                    />
                  </CardBody>
                </Card>
              </Col>
            </Row>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={modal} toggle={toggle}>
        <ModalHeader toggle={toggle} tag="h4">
          Edit Agency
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
                  <Label className="form-label">Agency Name</Label>
                  <Input
                    name="name"
                    type="text"
                    placeholder="Enter Agency Name"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.name || ""}
                    invalid={
                      validation.touched.name && validation.errors.name
                        ? true
                        : false
                    }
                  />
                  {validation.touched.name && validation.errors.name ? (
                    <FormFeedback type="invalid">
                      {validation.errors.name}
                    </FormFeedback>
                  ) : null}
                </div>

                <div className="mb-3">
                  <Label className="form-label">Agency Code</Label>
                  <Input
                    name="code"
                    type="text"
                    placeholder="Enter Agency Code"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.code || ""}
                    invalid={
                      validation.touched.code && validation.errors.code
                        ? true
                        : false
                    }
                  />
                  {validation.touched.code && validation.errors.code ? (
                    <FormFeedback type="invalid">
                      {validation.errors.code}
                    </FormFeedback>
                  ) : null}
                </div>

                <div className="mb-3">
                  <Label className="form-label">Street</Label>
                  <Input
                    name="address.street"
                    type="text"
                    placeholder="Enter Street"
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
                </div>

                <div className="mb-3">
                  <Label className="form-label">City</Label>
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
                </div>

                <div className="mb-3">
                  <Label className="form-label">State</Label>
                  <Input
                    name="address.state"
                    type="text"
                    placeholder="Enter State"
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
                </div>

                <div className="mb-3">
                  <Label className="form-label">Country</Label>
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
                </div>

                <div className="mb-3">
                  <Label className="form-label">Zip Code</Label>
                  <Input
                    name="address.zipCode"
                    type="text"
                    placeholder="Enter Zip Code"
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
                </div>

                <div className="mb-3">
                  <Label className="form-label">Email</Label>
                  <Input
                    name="contact.email"
                    type="email"
                    placeholder="Enter Email"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.contact.email || ""}
                    invalid={
                      validation.touched.contact?.email &&
                      validation.errors.contact?.email
                        ? true
                        : false
                    }
                  />
                  {validation.touched.contact?.email &&
                  validation.errors.contact?.email ? (
                    <FormFeedback type="invalid">
                      {validation.errors.contact.email}
                    </FormFeedback>
                  ) : null}
                </div>

                <div className="mb-3">
                  <Label className="form-label">Phone</Label>
                  <Input
                    name="contact.phone"
                    type="text"
                    placeholder="Enter Phone"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.contact.phone || ""}
                    invalid={
                      validation.touched.contact?.phone &&
                      validation.errors.contact?.phone
                        ? true
                        : false
                    }
                  />
                  {validation.touched.contact?.phone &&
                  validation.errors.contact?.phone ? (
                    <FormFeedback type="invalid">
                      {validation.errors.contact.phone}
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
                  <Label className="form-label">Company</Label>
                  <Input
                    name="company"
                    type="select"
                    className="form-select"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.company || ""}
                    invalid={
                      validation.touched.company && validation.errors.company
                        ? true
                        : false
                    }
                  >
                    <option value="">Select Company</option>
                    {companies &&
                      companies.map((company) => (
                        <option key={company._id} value={company._id}>
                          {company.nom}
                        </option>
                      ))}
                  </Input>
                  {validation.touched.company && validation.errors.company ? (
                    <FormFeedback type="invalid">
                      {validation.errors.company}
                    </FormFeedback>
                  ) : null}
                </div>
              </Col>
            </Row>
            <Row>
              <Col>
                <div className="text-end">
                  <button type="submit" className="btn btn-success save-user">
                    Update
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

export default AgencyList;
