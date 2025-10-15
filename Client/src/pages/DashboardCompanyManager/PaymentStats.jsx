import { useState, useEffect } from "react";
import { Card, CardBody } from "reactstrap";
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

const PaymentStats = () => {
  const [stats, setStats] = useState({
    totalPayments: 0,
    thisMonth: 0,
    lastMonth: 0,
    loading: true,
  });

  useEffect(() => {
    const fetchPaymentStats = async () => {
      try {
        setStats((prev) => ({ ...prev, loading: true }));

        // Get user info and role
        const userInfo = getUserInfo();
        const userRole = getUserRole();

        console.log("=== PAYMENT STATS DEBUG ===");
        console.log("User role:", userRole);
        console.log("User info:", userInfo);
        console.log("User company:", userInfo?.company);
        console.log("Company ID:", userInfo?.company?._id);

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

          console.log("✅ Using company-specific payments for:", companyId);
          response = await getPaymentsByCompanyId(companyId);
        } else {
          console.log("Using general payments (not company manager)");
          response = await getAllPayments();
        }

        // Handle different response formats
        let payments = [];
        if (
          response?.data?.data?.data &&
          Array.isArray(response.data.data.data)
        ) {
          payments = response.data.data.data;
        } else if (response?.data?.data && Array.isArray(response.data.data)) {
          payments = response.data.data;
        } else if (response?.data && Array.isArray(response.data)) {
          payments = response.data;
        }

        // Calculate total payments
        const totalPayments = payments.reduce((sum, payment) => {
          const amount = parseFloat(payment.amount) || 0;
          return sum + amount;
        }, 0);

        // Calculate this month's payments
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const thisMonth = payments
          .filter((payment) => {
            const paymentDate = new Date(payment.created_at);
            return (
              paymentDate.getMonth() === currentMonth &&
              paymentDate.getFullYear() === currentYear
            );
          })
          .reduce((sum, payment) => {
            const amount = parseFloat(payment.amount) || 0;
            return sum + amount;
          }, 0);

        // Calculate last month's payments
        const lastMonth = payments
          .filter((payment) => {
            const paymentDate = new Date(
              payment.createdAt ||
                payment.paymentDate ||
                payment.payment_date ||
                payment.date ||
                payment.created_at
            );
            const lastMonthDate = new Date(currentYear, currentMonth - 1);
            return (
              paymentDate.getMonth() === lastMonthDate.getMonth() &&
              paymentDate.getFullYear() === lastMonthDate.getFullYear()
            );
          })
          .reduce((sum, payment) => {
            const amount = parseFloat(payment.amount) || 0;
            return sum + amount;
          }, 0);

        setStats({
          totalPayments,
          thisMonth,
          lastMonth,
          loading: false,
        });
      } catch (error) {
        console.error("Error fetching payment stats:", error);
        setStats((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchPaymentStats();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "TND",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card className="mini-stats-wid" style={{ height: "90%" }}>
      <CardBody className="d-flex flex-column h-100">
        <div className="d-flex align-items-start flex-grow-1">
          <div className="flex-grow-1">
            <h4 className="mb-2">
              {stats.loading ? (
                <span className="text-muted">Loading...</span>
              ) : (
                formatCurrency(stats.totalPayments)
              )}
            </h4>
            <p className="text-muted mb-0">Total Payments</p>
            <div className="mt-3">
              <div className="d-flex justify-content-between">
                <span className="text-success">
                  <i className="bx bx-trending-up me-1"></i>
                  {formatCurrency(stats.thisMonth)} this month
                </span>
                <span className="text-info">
                  <i className="bx bx-calendar me-1"></i>
                  {formatCurrency(stats.lastMonth)} last month
                </span>
              </div>
            </div>
          </div>
          <div className="avatar-sm rounded-circle bg-success align-self-start mini-stat-icon">
            <span className="avatar-title rounded-circle bg-success">
              <i className="bx bx-credit-card font-size-24"></i>
            </span>
          </div>
        </div>
        <div className="mt-3">
          <Link to="/payments" className="btn btn-sm btn-outline-success">
            View history
          </Link>
        </div>
      </CardBody>
    </Card>
  );
};

export default PaymentStats;
