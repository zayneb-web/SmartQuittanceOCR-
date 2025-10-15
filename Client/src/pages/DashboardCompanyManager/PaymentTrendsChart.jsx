import { useState, useEffect } from "react";
import { Card, CardBody, CardTitle } from "reactstrap";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const PaymentTrendsChart = () => {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedPeriod, setSelectedPeriod] = useState("monthly"); // weekly, monthly, yearly

  useEffect(() => {
    const fetchPaymentTrendsData = async () => {
      try {
        setLoading(true);

        // Get user info and role
        const userInfo = getUserInfo();
        const userRole = getUserRole();

        console.log("=== PAYMENT TRENDS CHART DEBUG ===");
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

          console.log("✅ Fetching payment trends for company:", companyId);
          response = await getPaymentsByCompanyId(companyId);
        } else {
          console.log("Not a company manager, fetching all payments");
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

        // Calculate monthly payment totals for the last 12 months
        const monthlyData = {};
        const months = [];

        // Generate data based on selected period
        if (selectedPeriod === "weekly") {
          // Generate last 12 weeks
          for (let i = 11; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i * 7);
            const weekKey = `Week ${Math.ceil(
              (date.getDate() + date.getDay()) / 7
            )} ${date.toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            })}`;
            months.push(weekKey);
            monthlyData[weekKey] = 0;
          }
        } else if (selectedPeriod === "monthly") {
          // Generate last 12 months (including current month)
          for (let i = 11; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthKey = date.toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            });
            months.push(monthKey);
            monthlyData[monthKey] = 0;
          }

          // Also add next few months to catch future payments
          for (let i = 1; i <= 3; i++) {
            const date = new Date();
            date.setMonth(date.getMonth() + i);
            const monthKey = date.toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            });
            months.push(monthKey);
            monthlyData[monthKey] = 0;
          }
        } else if (selectedPeriod === "yearly") {
          // Generate last 5 years
          for (let i = 4; i >= 0; i--) {
            const date = new Date();
            date.setFullYear(date.getFullYear() - i);
            const yearKey = date.getFullYear().toString();
            months.push(yearKey);
            monthlyData[yearKey] = 0;
          }
        }

        // Filter payments based on selected year and month
        let filteredPayments = payments;

        if (selectedYear) {
          filteredPayments = filteredPayments.filter((payment) => {
            const paymentDate = new Date(
              payment.createdAt ||
                payment.paymentDate ||
                payment.date ||
                payment.payment_date ||
                payment.created_at
            );
            return paymentDate.getFullYear() === selectedYear;
          });
        }

        // Sum payments by month
        filteredPayments.forEach((payment) => {
          // Try different date fields and formats
          let paymentDate;
          const dateFields = [
            payment.createdAt,
            payment.paymentDate,
            payment.date,
            payment.payment_date,
            payment.created_at,
          ];

          for (const dateField of dateFields) {
            if (dateField) {
              paymentDate = new Date(dateField);
              if (!isNaN(paymentDate.getTime())) {
                break;
              }
            }
          }

          // If no valid date found, use current date
          if (!paymentDate || isNaN(paymentDate.getTime())) {
            paymentDate = new Date();
          }

          let periodKey;
          if (selectedPeriod === "weekly") {
            const weekNumber = Math.ceil(
              (paymentDate.getDate() + paymentDate.getDay()) / 7
            );
            periodKey = `Week ${weekNumber} ${paymentDate.toLocaleDateString(
              "en-US",
              {
                month: "short",
                year: "numeric",
              }
            )}`;
          } else if (selectedPeriod === "monthly") {
            periodKey = paymentDate.toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            });
          } else if (selectedPeriod === "yearly") {
            periodKey = paymentDate.getFullYear().toString();
          }

          // Convert amount to number to avoid string concatenation
          const paymentAmount = parseFloat(
            payment.amount || payment.price || 0
          );

          if (monthlyData[periodKey] !== undefined) {
            monthlyData[periodKey] += paymentAmount;
          } else {
            // Add the period to monthlyData if it doesn't exist
            monthlyData[periodKey] = paymentAmount;
            months.push(periodKey);
            console.log("PaymentTrendsChart - Added new period:", periodKey);
          }
        });

        const data = {
          labels: months,
          datasets: [
            {
              label: "Payment Amount (TND)",
              data: months.map((month) => monthlyData[month]),
              borderColor: "rgba(40, 167, 69, 1)",
              backgroundColor: "rgba(40, 167, 69, 0.1)",
              borderWidth: 2,
              fill: true,
              tension: 0.4,
            },
          ],
        };

        setChartData(data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching payment trends data:", error);
        setLoading(false);
      }
    };

    fetchPaymentTrendsData();
  }, [selectedYear, selectedPeriod]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          boxWidth: 12,
          padding: 10,
        },
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Amount (TND)",
        },
        ticks: {
          maxTicksLimit: 6,
        },
      },
      x: {
        title: {
          display: true,
          text: "Month",
        },
        ticks: {
          maxTicksLimit: 6,
        },
      },
    },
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
              <i className="bx bx-trending-up me-2"></i>
              Payment Trends by Month
            </h4>
            <div className="d-flex gap-2">
              <select
                className="form-control form-control-sm"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                style={{ width: "100px" }}
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
              <select
                className="form-control form-control-sm"
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                style={{ width: "100px" }}
              >
                {Array.from(
                  { length: 5 },
                  (_, i) => new Date().getFullYear() - 2 + i
                ).map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardTitle>
        <div style={{ height: "300px", maxHeight: "300px" }}>
          {chartData && (
            <Line data={chartData} options={options} height={200} />
          )}
        </div>
      </CardBody>
    </Card>
  );
};

export default PaymentTrendsChart;
