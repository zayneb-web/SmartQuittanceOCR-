import React, { useEffect, useState, useMemo } from "react";
import {
  Badge,
  Button,
  Card,
  CardBody,
  Col,
  Container,
  Form,
  FormGroup,
  Label,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane,
} from "reactstrap";
import classnames from "classnames";
import withRouter from "../../components/Common/withRouter";
import { Link } from "react-router-dom";

import TableContainer from "../../components/Common/TableContainer";

// flatpickr
import "flatpickr/dist/themes/material_blue.css";
import FlatPickr from "react-flatpickr";

import "/src/assets/scss/datatables.scss";

//Import Breadcrumb
import Breadcrumbs from "/src/components/Common/Breadcrumb";
import { handleSearchData } from "../../components/Common/searchFile";
import Spinners from "../../components/Common/Spinner";
import {
  getAllPayments,
  getPaymentsByCompanyId,
} from "../../services/licenseService";
import { ToastContainer, toast } from "react-toastify";
import moment from "moment";
import { getUserRole } from "../../utils/permissions";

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

const Payments = () => {
  //meta title
  document.title = "Payments | Skote - Vite React Admin & Dashboard Template";

  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [activeTab, setActiveTab] = useState("1");
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch payments from API
  const fetchPayments = async () => {
    try {
      setLoading(true);
      const userRole = getUserRole();
      const userInfo = getUserInfo();

      let response;

      console.log("=== PAYMENTS DEBUG ===");
      console.log("User role:", userRole);
      console.log("User info:", userInfo);
      console.log("User company:", userInfo?.company);
      console.log("Company ID:", userInfo?.company?._id);
      console.log(
        "Is company manager:",
        ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(userRole)
      );
      console.log("Has company:", !!userInfo?.company);

      if (["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(userRole)) {
        // For company managers, try to get company ID from userInfo or use Upcar's ID as fallback
        let companyId = userInfo?.company?._id;

        // Fallback: if no company in userInfo, use Upcar's ID for now
        if (!companyId) {
          console.log("⚠️ No company in userInfo, using Upcar ID as fallback");
          companyId = "687c2c816a326d7306218741"; // Upcar's ID
        }

        console.log("✅ Fetching payments for company:", companyId);
        response = await getPaymentsByCompanyId(companyId);
      } else {
        console.log("❌ Not a company manager, fetching all payments");
        response = await getAllPayments();
      }

      console.log("Full API response:", response);
      console.log("Response.data:", response?.data);
      console.log("Response.data.data:", response?.data?.data);

      // Handle different response formats like in Ecommerce
      let paymentsData = [];
      if (response && response.data) {
        // Check if it's a paginated response with nested data
        if (
          response.data.data &&
          response.data.data.data &&
          Array.isArray(response.data.data.data)
        ) {
          paymentsData = response.data.data.data;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          paymentsData = response.data.data;
        } else if (Array.isArray(response.data)) {
          paymentsData = response.data;
        } else {
          paymentsData = response.data;
        }
      } else if (Array.isArray(response)) {
        paymentsData = response;
      }

      // Ensure paymentsData is an array
      if (!Array.isArray(paymentsData)) {
        console.log("paymentsData is not an array:", paymentsData);
        paymentsData = [];
      }

      console.log("paymentsData after processing:", paymentsData);

      // Frontend filtering based on user role and company/agency
      let filteredData = paymentsData;

      if (userRole === "ADMIN_AGENCY" && userInfo?.agency) {
        console.log("Filtering payments for agency:", userInfo.agency);
        filteredData = paymentsData.filter(
          (payment) => payment.mongo_agency_id === userInfo.agency.toString()
        );
      } else if (userRole === "SUPER_ADMIN_ABSHORE") {
        console.log("SUPER_ADMIN_ABSHORE - showing all payments");
        // Admin sees all payments, no filtering needed
        filteredData = paymentsData;
      }
      // Company managers and finance managers get their data from backend endpoint, no frontend filtering needed

      console.log("Fetched payments:", paymentsData);
      console.log("Filtered payments:", filteredData);
      console.log("User role:", userRole);
      console.log("User info:", userInfo);

      setPayments(filteredData);
      setFilteredPayments(filteredData);
    } catch (error) {
      console.error("Error fetching payments:", error);
      toast.error(`Error loading payments: ${error.message}`);
      setPayments([]);
      setFilteredPayments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const toggleTab = (tab) => {
    if (activeTab !== tab) {
      setActiveTab(tab);
    }
  };

  // search and filter
  const handleSelect = (ele) => {
    let search = ele.target.value;
    if (search === "All") {
      setFilteredPayments(payments);
    } else {
      handleSearchData({
        setState: setFilteredPayments,
        data: payments,
        item: search,
      });
    }
  };

  // Filter by status
  const filterByStatus = (status) => {
    if (status === "All") {
      setFilteredPayments(payments);
    } else {
      const filtered = payments.filter((payment) => payment.status === status);
      setFilteredPayments(filtered);
    }
  };

  // Filter by payment method
  const filterByPaymentMethod = (method) => {
    if (method === "All") {
      setFilteredPayments(payments);
    } else {
      const filtered = payments.filter(
        (payment) => payment.payment_method === method
      );
      setFilteredPayments(filtered);
    }
  };

  // Filter by payment date
  const filterByPaymentDate = (date) => {
    if (!date || date.length === 0) {
      setFilteredPayments(payments);
      return;
    }

    const selectedDate = moment(date[0]).format("YYYY-MM-DD");
    const filtered = payments.filter((payment) => {
      const paymentDate = moment(payment.payment_date).format("YYYY-MM-DD");
      return paymentDate === selectedDate;
    });

    setFilteredPayments(filtered);
    setSelectedDate(date[0]);
  };

  // Sort by date (newest/oldest)
  const sortByDate = (order) => {
    if (order === "newest") {
      const sorted = [...payments].sort(
        (a, b) => new Date(b.payment_date) - new Date(a.payment_date)
      );
      setFilteredPayments(sorted);
    } else if (order === "oldest") {
      const sorted = [...payments].sort(
        (a, b) => new Date(a.payment_date) - new Date(b.payment_date)
      );
      setFilteredPayments(sorted);
    } else {
      setFilteredPayments(payments);
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setFilteredPayments(payments);
    setSelectedDate(null);
  };

  const columns = useMemo(
    () => [
      {
        header: "Payment Date",
        accessorKey: "payment_date",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          return moment(cellProps.row.original.payment_date).format(
            "MMM DD, YYYY"
          );
        },
      },
      {
        header: "License ID",
        accessorKey: "licence_id",
        enableColumnFilter: false,
        enableSorting: true,
      },
      {
        header: "Amount",
        accessorKey: "amount",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          return `$${parseFloat(cellProps.row.original.amount).toFixed(2)}`;
        },
      },
      {
        header: "Currency",
        accessorKey: "currency",
        enableColumnFilter: false,
        enableSorting: true,
      },
      {
        header: "Payment Method",
        accessorKey: "payment_method",
        enableColumnFilter: false,
        enableSorting: true,
      },
      {
        header: "Status",
        accessorKey: "status",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const status = cellProps.row.original.status;
          switch (status) {
            case "succeeded":
              return (
                <Badge className="bg-success font-size-10">Succeeded</Badge>
              );
            case "pending":
              return <Badge className="bg-warning font-size-10">Pending</Badge>;
            case "paid":
              return <Badge className="bg-success font-size-10">Paid</Badge>;
            case "failed":
              return <Badge className="bg-danger font-size-10">Failed</Badge>;
            case "refunded":
              return <Badge className="bg-info font-size-10">Refunded</Badge>;
            case "pending_verification":
              return (
                <Badge className="bg-secondary font-size-10">
                  Pending Verification
                </Badge>
              );
            default:
              return (
                <Badge className="bg-light text-dark font-size-10">
                  {status}
                </Badge>
              );
          }
        },
      },
      {
        header: "Stripe Payment Intent",
        accessorKey: "stripe_payment_intent_id",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const intentId = cellProps.row.original.stripe_payment_intent_id;
          return intentId ? (
            <span className="text-muted font-size-12">
              {intentId.substring(0, 20)}...
            </span>
          ) : (
            <span className="text-muted">-</span>
          );
        },
      },
      {
        header: "Actions",
        accessorKey: "actions",
        enableColumnFilter: false,
        enableSorting: false,
        cell: (cellProps) => {
          const payment = cellProps.row.original;
          const canViewInvoice =
            payment.status === "succeeded" || payment.status === "paid";

          return (
            <div className="d-flex gap-2">
              {canViewInvoice ? (
                <Link
                  to={`/invoices-detail/${payment.licence_id}`}
                  className="text-info"
                  title="View Invoice"
                >
                  <i className="mdi mdi-file-document font-size-16" />
                </Link>
              ) : (
                <span className="text-muted">N/A</span>
              )}
            </div>
          );
        },
      },
    ],
    []
  );

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumb */}
          <Breadcrumbs title="Payments" breadcrumbItem="Payment Management" />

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
                      You are viewing payments filtered for your{" "}
                      {userRole === "ADMIN_AGENCY" ? "agency" : "company"}.
                      {payments.length === 0 && !loading && (
                        <div className="mt-2">
                          <small className="text-muted">
                            No payments found for your{" "}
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
            <Col lg="12">
              <Card>
                <CardBody>
                  <h4 className="card-title mb-3">Payments</h4>
                  {loading ? (
                    <Spinners setLoading={setLoading} />
                  ) : (
                    <>
                      {payments.length === 0 && !loading && (
                        <div className="text-center mb-3">
                          <p className="text-muted">No payments found.</p>
                          <Button
                            color="primary"
                            onClick={fetchPayments}
                            className="me-2"
                          >
                            Retry
                          </Button>
                        </div>
                      )}
                      <ul
                        className="nav nav-tabs nav-tabs-custom"
                        role="tablist"
                      >
                        <NavItem>
                          <NavLink
                            className={classnames({
                              active: activeTab === "1",
                            })}
                            onClick={() => {
                              toggleTab("1");
                            }}
                          >
                            All Payments
                          </NavLink>
                        </NavItem>
                        <NavItem>
                          <NavLink
                            className={classnames({
                              active: activeTab === "2",
                            })}
                            onClick={() => {
                              toggleTab("2");
                            }}
                          >
                            Pending Payments
                          </NavLink>
                        </NavItem>
                      </ul>

                      <TabContent activeTab={activeTab} className="p-3">
                        <TabPane tabId="1" id="all-payments">
                          <Form>
                            <Row className="mb-4">
                              <div className="col-xl col-sm-6">
                                <FormGroup className="mb-0">
                                  <Label>Payment Date :</Label>
                                  <FlatPickr
                                    className="form-control"
                                    name="paymentDate"
                                    selected={selectedDate}
                                    onChange={filterByPaymentDate}
                                    placeholder="Select date to filter"
                                    options={{
                                      dateFormat: "d M, Y",
                                      allowInput: true,
                                      clearButton: true,
                                    }}
                                  />
                                </FormGroup>
                              </div>

                              <Col sm={6} className="col-xl">
                                <FormGroup className="mb-3">
                                  <Label className="form-label">
                                    Payment Method
                                  </Label>
                                  <select
                                    className="form-control select2-search-disable"
                                    onChange={(e) =>
                                      filterByPaymentMethod(e.target.value)
                                    }
                                  >
                                    <option value="All">All</option>
                                    <option value="stripe">Stripe</option>
                                    <option value="paypal">PayPal</option>
                                    <option value="bank_transfer">
                                      Bank Transfer
                                    </option>
                                    <option value="credit_card">
                                      Credit Card
                                    </option>
                                  </select>
                                </FormGroup>
                              </Col>

                              <Col sm={6} className="col-xl">
                                <FormGroup className="mb-3">
                                  <Label className="form-label">Status</Label>
                                  <select
                                    className="form-control select2-search-disable"
                                    onChange={(e) =>
                                      filterByStatus(e.target.value)
                                    }
                                  >
                                    <option value="All">All</option>
                                    <option value="succeeded">Succeeded</option>
                                    <option value="pending">Pending</option>
                                    <option value="failed">Failed</option>
                                    <option value="refunded">Refunded</option>
                                    <option value="pending_verification">
                                      Pending Verification
                                    </option>
                                  </select>
                                </FormGroup>
                              </Col>

                              <Col sm={6} className="col-xl">
                                <FormGroup className="mb-3">
                                  <Label className="form-label">Currency</Label>
                                  <select
                                    className="form-control select2-search-disable"
                                    onChange={(e) => handleSelect(e)}
                                  >
                                    <option value="All">All</option>
                                    <option value="USD">USD</option>
                                    <option value="EUR">EUR</option>
                                    <option value="GBP">GBP</option>
                                  </select>
                                </FormGroup>
                              </Col>

                              <Col sm={6} className="col-xl">
                                <FormGroup className="mb-3">
                                  <Label className="form-label">
                                    Sort by Date
                                  </Label>
                                  <select
                                    className="form-control select2-search-disable"
                                    onChange={(e) => sortByDate(e.target.value)}
                                  >
                                    <option value="default">Default</option>
                                    <option value="newest">Newest First</option>
                                    <option value="oldest">Oldest First</option>
                                  </select>
                                </FormGroup>
                              </Col>

                              <div className="col-xl col-sm-6 align-self-end">
                                <div className="mb-3">
                                  <Button
                                    type="button"
                                    color="primary"
                                    className="w-md"
                                    onClick={resetFilters}
                                  >
                                    Reset Filters
                                  </Button>
                                </div>
                              </div>
                            </Row>
                          </Form>

                          <TableContainer
                            columns={columns}
                            data={filteredPayments || []}
                            isCustomPageSize={true}
                            isPagination={true}
                            isGlobalFilter={true}
                            SearchPlaceholder="Search payments..."
                            paginationWrapper="dataTables_paginate paging_simple_numbers"
                            pagination="pagination"
                            tableClass="table-hover table-nowrap datatable dt-responsive nowrap dataTable no-footer dtr-inline"
                          />
                        </TabPane>
                        <TabPane tabId="2" id="pending-payments">
                          <div>
                            <TableContainer
                              columns={columns}
                              data={
                                Array.isArray(payments)
                                  ? payments.filter(
                                      (payment) =>
                                        payment.status === "pending" ||
                                        payment.status ===
                                          "pending_verification"
                                    )
                                  : []
                              }
                              isCustomPageSize={true}
                              isPagination={true}
                              isGlobalFilter={true}
                              pagination="pagination"
                              SearchPlaceholder="Search pending payments..."
                              paginationWrapper="dataTables_paginate paging_simple_numbers"
                              tableClass="table-hover table-nowrap datatable dt-responsive nowrap dataTable no-footer dtr-inline"
                            />
                          </div>
                        </TabPane>
                      </TabContent>
                    </>
                  )}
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

export default withRouter(Payments);
