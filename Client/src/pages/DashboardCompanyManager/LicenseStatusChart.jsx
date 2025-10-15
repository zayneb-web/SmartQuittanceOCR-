import { useState, useEffect } from "react";
import { Card, CardBody, CardTitle } from "reactstrap";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Pie } from "react-chartjs-2";
import { getAllLicenses } from "../../services/licenseService";

ChartJS.register(ArcElement, Tooltip, Legend);

const LicenseStatusChart = () => {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLicenseStatusData = async () => {
      try {
        setLoading(true);

        // Fetch licenses data
        const response = await getAllLicenses();
        const licenses = response.data || [];

        // Calculate status distribution
        const statusCounts = {
          pending: 0,
          validated: 0,
          rejected: 0,
          expired: 0,
        };

        licenses.forEach((license) => {
          const status = license.status || "pending";
          if (
            status === "validated" ||
            status === "approved" ||
            status === "paid"
          ) {
            statusCounts.validated++;
          } else if (status === "rejected" || status === "denied") {
            statusCounts.rejected++;
          } else if (status === "expired") {
            statusCounts.expired++;
          } else {
            statusCounts.pending++;
          }
        });

        const data = {
          labels: ["Pending", "Validated", "Rejected", "Expired"],
          datasets: [
            {
              data: [
                statusCounts.pending,
                statusCounts.validated,
                statusCounts.rejected,
                statusCounts.expired,
              ],
              backgroundColor: [
                "rgba(255, 193, 7, 0.8)",
                "rgba(40, 167, 69, 0.8)",
                "rgba(220, 53, 69, 0.8)",
                "rgba(108, 117, 125, 0.8)",
              ],
              borderColor: [
                "rgba(255, 193, 7, 1)",
                "rgba(40, 167, 69, 1)",
                "rgba(220, 53, 69, 1)",
                "rgba(108, 117, 125, 1)",
              ],
              borderWidth: 1,
            },
          ],
        };

        setChartData(data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching license status data:", error);
        setLoading(false);
      }
    };

    fetchLicenseStatusData();
  }, []);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          boxWidth: 12,
          padding: 8,
          font: {
            size: 11,
          },
        },
      },
      title: {
        display: false,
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
        <CardTitle className="mb-3">
          <h5 className="card-title mb-0">
            <i className="bx bx-pie-chart me-2"></i>
            License Status
          </h5>
        </CardTitle>
        <div style={{ height: "250px" }}>
          {chartData && <Pie data={chartData} options={options} />}
        </div>
      </CardBody>
    </Card>
  );
};

export default LicenseStatusChart;
