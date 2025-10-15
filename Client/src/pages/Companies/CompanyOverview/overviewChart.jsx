import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Card, CardBody, CardTitle } from "reactstrap";
import ReactApexChart from "react-apexcharts";
import getChartColorsArray from "../../../components/Common/ChartsDynamicColor";
import { getPaymentsByCompanyId } from "../../../services/licenseService";

const OverviewChart = ({ dataColors, companyId }) => {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);

  const apexOverviewColors = getChartColorsArray(dataColors);

  // Fetch payment data for specific company
  const fetchCompanyPaymentData = async () => {
    try {
      setLoading(true);

      console.log("OverviewChart - companyId prop:", companyId);

      if (!companyId) {
        console.log("No company ID provided to OverviewChart");
        setChartData([]);
        setTotalRevenue(0);
        return;
      }

      console.log("Fetching payments for company:", companyId);
      const response = await getPaymentsByCompanyId(companyId);
      console.log("Company Payments API Response:", response);
      console.log("Response.data:", response?.data);
      console.log("Response.data.data:", response?.data?.data);

      let paymentsData = [];
      if (response && response.data) {
        // Handle different response formats
        if (
          response.data.data &&
          response.data.data.data &&
          Array.isArray(response.data.data.data)
        ) {
          paymentsData = response.data.data.data;
          console.log("Using response.data.data.data (paginated format)");
        } else if (response.data.data && Array.isArray(response.data.data)) {
          paymentsData = response.data.data;
          console.log("Using response.data.data (nested format)");
        } else if (Array.isArray(response.data)) {
          paymentsData = response.data;
          console.log("Using response.data (direct array)");
        } else {
          paymentsData = response.data;
          console.log("Using response.data (object format)");
        }
      }

      console.log("Final processed payments data:", paymentsData);
      console.log("Payments data length:", paymentsData.length);
      console.log("Is payments data array:", Array.isArray(paymentsData));

      processPaymentData(paymentsData);
    } catch (error) {
      console.error("Error fetching company payment data:", error);
      console.error("Error details:", error.response?.data);
      setChartData([]);
      setTotalRevenue(0);
    } finally {
      setLoading(false);
    }
  };

  // Process payment data for chart
  const processPaymentData = (payments) => {
    console.log("Processing payments:", payments);

    if (!Array.isArray(payments) || payments.length === 0) {
      console.log("No payments to process");
      setChartData([]);
      setTotalRevenue(0);
      return;
    }

    // Group payments by month
    const monthlyData = {};
    let totalAmount = 0;

    payments.forEach((payment, index) => {
      console.log(`Payment ${index + 1}:`, payment);

      if (payment.amount && payment.payment_date) {
        const paymentDate = new Date(payment.payment_date);
        const monthKey = paymentDate.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        });

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = 0;
        }

        const amount = parseFloat(payment.amount);
        monthlyData[monthKey] += amount;
        totalAmount += amount;
      }
    });

    console.log("Monthly payment data:", monthlyData);

    // Sort months chronologically
    const sortedMonths = Object.keys(monthlyData).sort((a, b) => {
      const dateA = new Date(a);
      const dateB = new Date(b);
      return dateA - dateB;
    });

    const data = sortedMonths.map((month) => monthlyData[month]);

    console.log("Chart data:", data);
    console.log("Total revenue:", totalAmount);

    setChartData(data);
    setTotalRevenue(totalAmount);
  };

  useEffect(() => {
    fetchCompanyPaymentData();
  }, [companyId]);

  const options = {
    chart: {
      height: 290,
      type: "bar",
      toolbar: {
        show: true,
      },
    },
    plotOptions: {
      bar: {
        columnWidth: "60%",
        endingShape: "rounded",
        borderRadius: 4,
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return "$" + val.toFixed(0);
      },
      style: {
        fontSize: "12px",
        fontWeight: "bold",
      },
    },
    series: [
      {
        name: "Revenue",
        data: chartData,
      },
    ],
    grid: {
      yaxis: {
        lines: {
          show: true,
        },
      },
      xaxis: {
        lines: {
          show: false,
        },
      },
    },
    yaxis: {
      title: {
        text: "Revenue ($)",
      },
      labels: {
        formatter: function (val) {
          return "$" + val.toFixed(0);
        },
      },
    },
    xaxis: {
      categories:
        chartData.length > 0
          ? [
              "Jan",
              "Feb",
              "Mar",
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep",
              "Oct",
              "Nov",
              "Dec",
            ].slice(0, chartData.length)
          : [],
      title: {
        text: "Month",
      },
      labels: {
        rotate: -45,
        style: {
          fontSize: "12px",
        },
      },
    },
    colors: apexOverviewColors,
    tooltip: {
      y: {
        formatter: function (val) {
          return "$" + val.toFixed(2) + " revenue";
        },
      },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            height: 250,
          },
          dataLabels: {
            enabled: false,
          },
        },
      },
    ],
  };

  const series = [
    {
      name: "Revenue",
      data: chartData,
    },
  ];

  return (
    <Card>
      <CardBody>
        <CardTitle className="mb-4">
          Company Payment History
          {loading && (
            <small className="text-muted ms-2">
              <i className="mdi mdi-loading mdi-spin"></i> Loading...
            </small>
          )}
        </CardTitle>
        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : chartData.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-muted">
              No payment data available for this company
            </p>
          </div>
        ) : (
          <div>
            <div className="text-center mb-3">
              <h4 className="text-success mb-1">${totalRevenue.toFixed(2)}</h4>
              <p className="text-muted mb-0">Total Revenue</p>
            </div>
            <ReactApexChart
              options={options}
              series={series}
              type="bar"
              height="290"
              className="apex-charts"
            />
          </div>
        )}
      </CardBody>
    </Card>
  );
};

OverviewChart.propTypes = {
  dataColors: PropTypes.array,
  companyId: PropTypes.string,
};

export default OverviewChart;
