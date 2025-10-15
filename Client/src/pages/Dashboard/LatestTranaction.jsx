import React, { useState, useMemo, useEffect } from "react";
import PropTypes from "prop-types";
import withRouter from "../../components/Common/withRouter";

import { Badge, Button, Card, CardBody } from "reactstrap";
import TransactionModal from "./TransactionModal";

import TableContainer from "../../components/Common/TableContainer";
import {
  getAllPayments,
  getPaymentsByCompanyId,
} from "../../services/licenseService";
import { getUserRole } from "../../utils/permissions";
import { Link } from "react-router-dom";
import moment from "moment";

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

const LatestTransaction = () => {
  const [modal1, setModal1] = useState(false);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const toggleViewModal = () => setModal1(!modal1);
  const [transaction, setTransaction] = useState(null);

  // Fetch real payments from API
  const fetchPayments = async () => {
    try {
      setLoading(true);
      const userRole = getUserRole();
      const userInfo = getUserInfo();

      let response;

      if (
        ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(userRole) &&
        userInfo?.company
      ) {
        console.log("Fetching payments for company:", userInfo.company._id);
        response = await getPaymentsByCompanyId(userInfo.company._id);
      } else {
        console.log("Fetching all payments");
        response = await getAllPayments();
      }

      console.log("Full API response:", response);
      console.log("Response.data:", response?.data);
      console.log("Response.data.data:", response?.data?.data);

      // Handle different response formats like in Payments page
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

      // Get only the latest 5 payments for the dashboard
      const latestPayments = filteredData
        .sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date))
        .slice(0, 5);

      setPayments(latestPayments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const columns = useMemo(
    () => [
      {
        header: () => <input type="checkbox" className="form-check-input" />,
        accessorKey: "id",
        enableColumnFilter: false,
        enableSorting: true,
        cell: () => {
          return <input type="checkbox" className="form-check-input" />;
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
          return (
            <span className="fw-bold text-success">
              ${parseFloat(cellProps.row.original.amount).toFixed(2)}
            </span>
          );
        },
      },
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
        header: "Status",
        accessorKey: "status",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const status = cellProps.row.original.status;
          let badgeClass = "danger";
          if (status === "succeeded" || status === "paid") {
            badgeClass = "success";
          } else if (
            status === "pending" ||
            status === "pending_verification"
          ) {
            badgeClass = "warning";
          } else if (status === "refunded") {
            badgeClass = "info";
          }
          return (
            <Badge className={`font-size-11 badge-soft-${badgeClass}`}>
              {status === "succeeded" || status === "paid"
                ? "Paid"
                : status === "pending"
                ? "Pending"
                : status === "pending_verification"
                ? "Pending Verification"
                : status === "refunded"
                ? "Refunded"
                : status === "failed"
                ? "Failed"
                : status}
            </Badge>
          );
        },
      },
      {
        header: "Payment Method",
        accessorKey: "payment_method",
        enableColumnFilter: false,
        enableSorting: true,
        cell: (cellProps) => {
          const method = cellProps.row.original.payment_method;
          let iconClass = "";
          if (method === "paypal") {
            iconClass = "fab fa-cc-paypal me-1";
          } else if (method === "bank_transfer") {
            iconClass = "fas fa-university me-1";
          } else if (method === "credit_card") {
            iconClass = "fab fa-cc-mastercard me-1";
          } else if (method === "stripe") {
            iconClass = "fab fa-cc-stripe me-1";
          }
          return (
            <span>
              <i className={iconClass}></i> {method}
            </span>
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
          const isSucceeded = payment.status === "succeeded" || payment.status === "paid";

          return (
            <div className="d-flex gap-2">
              <Button
                type="button"
                color="primary"
                className="btn-sm btn-rounded"
                onClick={() => {
                  toggleViewModal();
                  setTransaction(cellProps.row.original);
                }}
              >
                View Details
              </Button>
              {isSucceeded && (
                <Link
                  to={`/invoices-detail/${payment.licence_id}`}
                  className="btn btn-success btn-sm btn-rounded"
                  title="Download Invoice"
                >
                  <i className="mdi mdi-download me-1"></i>
                  Invoice
                </Link>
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
      <TransactionModal
        isOpen={modal1}
        toggle={toggleViewModal}
        transaction={transaction}
      />
      <Card>
        <CardBody>
          <div className="mb-4 h4 card-title">Latest Payments</div>
          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Loading latest payments...</p>
            </div>
          ) : (
            <TableContainer
              columns={columns}
              data={payments}
              isGlobalFilter={false}
              tableClass="align-middle table-nowrap mb-0"
              theadClass="table-light"
            />
          )}
        </CardBody>
      </Card>
    </React.Fragment>
  );
};

LatestTransaction.propTypes = {
  latestTransaction: PropTypes.array,
};

export default withRouter(LatestTransaction);
