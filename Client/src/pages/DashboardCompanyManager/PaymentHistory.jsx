import { useState, useEffect } from "react";
import { Card, CardBody, CardTitle, Table, Badge } from "reactstrap";
import { Link } from "react-router-dom";
import {
  getAllPayments,
  getPaymentsByCompanyId,
} from "../../services/licenseService";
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

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPaymentHistory = async () => {
      try {
        setLoading(true);

        // Get user info and role
        const userInfo = getUserInfo();
        const userRole = getUserRole();

        console.log("=== PAYMENT HISTORY DEBUG ===");
        console.log("User role:", userRole);
        console.log("User info:", userInfo);
        console.log("User company:", userInfo?.company);

        // Use company-specific endpoint for company managers
        let response;
        if (["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(userRole)) {
          // For company managers, try to get company ID from userInfo or use Upcar's ID as fallback
          let companyId = userInfo?.company?._id;

          // Fallback: if no company in userInfo, use Upcar's ID for now
          if (!companyId) {
            console.log(
              "⚠️ No company in userInfo, using Upcar ID as fallback"
            );
            companyId = "687c2c816a326d7306218741"; // Upcar's ID
          }

          console.log("✅ Fetching payment history for company:", companyId);
          response = await getPaymentsByCompanyId(companyId);
        } else {
          console.log("Not a company manager, fetching all payments");
          response = await getAllPayments();
        }

        // Handle different response formats like in Payments.jsx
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

        console.log("PaymentHistory - paymentsData:", paymentsData);

        // Map and format the payments data using the correct structure from Payments.jsx
        const formattedPayments = paymentsData
          .slice(0, 5)
          .map((payment, index) => {
            const formattedPayment = {
              id: payment._id || payment.id || `payment-${index}`,
              licenseId: payment.licence_id || payment.license_id || "N/A",
              amount: payment.amount || 0,
              paymentMethod: payment.payment_method || "stripe",
              status: payment.status || "succeeded",
              paymentDate:
                payment.payment_date ||
                payment.createdAt ||
                new Date().toISOString(),
              stripePaymentIntent: payment.stripe_payment_intent_id || null,
            };
            console.log(`Payment ${index + 1}:`, formattedPayment);
            return formattedPayment;
          });

        setPayments(formattedPayments);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching payment history:", error);
        setLoading(false);
      }
    };

    fetchPaymentHistory();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case "paid":
        return <Badge color="success">Paid</Badge>;
      case "pending":
        return <Badge color="warning">Pending</Badge>;
      case "failed":
        return <Badge color="danger">Failed</Badge>;
      case "refunded":
        return <Badge color="info">Refunded</Badge>;
      case "pending_verification":
        return <Badge color="secondary">Pending Verification</Badge>;
      default:
        return <Badge color="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardBody>
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardBody>
        <CardTitle className="mb-4">
          <div className="d-flex justify-content-between align-items-center">
            <h4 className="card-title mb-0">
              <i className="bx bx-money me-2"></i>
              Payment History
            </h4>
            <Link to="/payments" className="btn btn-sm btn-success">
              View all
            </Link>
          </div>
        </CardTitle>

        <div className="table-responsive">
          <Table className="table align-middle table-nowrap mb-0">
            <thead className="table-light">
              <tr>
                <th>License ID</th>
                <th>Amount</th>
                <th>Date of payment</th>
                <th>Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <span className="fw-bold">{payment.licenseId}</span>
                  </td>
                  <td>
                    <span className="fw-bold">
                      {parseFloat(payment.amount).toFixed(2)} dt
                      {payment.currency}
                    </span>
                  </td>
                  <td>
                    {new Date(payment.paymentDate).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td>
                    <span className="text-muted text-capitalize">
                      {payment.paymentMethod}
                    </span>
                  </td>
                  <td>{getStatusBadge(payment.status)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </CardBody>
    </Card>
  );
};

export default PaymentHistory;
