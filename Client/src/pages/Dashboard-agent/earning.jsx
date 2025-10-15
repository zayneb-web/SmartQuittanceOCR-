import { useState, useEffect } from "react";
import { Card, CardBody, Spinner } from "reactstrap";
import ReactApexChart from "react-apexcharts";
import { useDispatch } from "react-redux";
import { getEarningChartsData } from "../../store/dashboard-saas/actions";
import QuittanceService from "../../services/quittanceService";

const Earning = () => {
  const dispatch = useDispatch();
  const [quittanceData, setQuittanceData] = useState({
    monthlyData: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const fetchQuittanceData = async () => {
      try {
        setQuittanceData((prev) => ({ ...prev, loading: true, error: null }));

        console.log("Fetching quittances for earning chart...");
        const response = await QuittanceService.getQuittances(1, 100);
        console.log("Quittances response for earning:", response);
        console.log("Response structure:", {
          hasQuittances: !!response.quittances,
          hasData: !!response.data,
          quittancesLength: response.quittances?.length,
          dataLength: response.data?.length,
        });

        const quittances = response.quittances || response.data || [];
        console.log("Final quittances array:", quittances);
        console.log("Number of quittances:", quittances.length);

        // Process quittance data for monthly evolution
        const monthlyCounts = {};
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();

        console.log("Current date:", currentDate);
        console.log(
          "Current month:",
          currentMonth,
          "Current year:",
          currentYear
        );

        // Initialize last 6 months (corrected logic)
        for (let i = 5; i >= 0; i--) {
          const targetMonth = currentMonth - i;
          const month = targetMonth < 0 ? targetMonth + 12 : targetMonth;
          const year = targetMonth < 0 ? currentYear - 1 : currentYear;
          const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;
          monthlyCounts[monthKey] = 0;
        }

        console.log("Initialized monthly counts:", monthlyCounts);

        // Count quittances by month
        quittances.forEach((quittance, index) => {
          console.log(`Processing quittance ${index + 1}:`, quittance);

          if (quittance.createdAt) {
            const date = new Date(quittance.createdAt);
            console.log(`Quittance ${index + 1} date:`, date);

            const monthKey = `${date.getFullYear()}-${String(
              date.getMonth() + 1
            ).padStart(2, "0")}`;

            console.log(`Quittance ${index + 1} monthKey:`, monthKey);
            console.log(
              `Month key exists in monthlyCounts:`,
              monthlyCounts[monthKey] !== undefined
            );

            if (monthlyCounts[monthKey] !== undefined) {
              monthlyCounts[monthKey]++;
              console.log(
                `Incremented count for ${monthKey}, new count:`,
                monthlyCounts[monthKey]
              );
            } else {
              console.log(`Month key ${monthKey} not found in monthlyCounts`);
            }
          } else {
            console.log(`Quittance ${index + 1} has no createdAt field`);
          }
        });

        console.log("Final monthly counts:", monthlyCounts);

        // Convert to array format for chart
        const monthlyData = Object.values(monthlyCounts);
        const monthLabels = Object.keys(monthlyCounts).map((key) => {
          const [year, month] = key.split("-");
          const date = new Date(parseInt(year), parseInt(month) - 1);
          return date.toLocaleDateString("en-US", { month: "short" });
        });

        setQuittanceData({
          monthlyData,
          monthLabels,
          loading: false,
          error: null,
        });

        // Dispatch chart data for Redux store
        dispatch(getEarningChartsData(monthlyData));
      } catch (error) {
        console.error("Error fetching quittance data:", error);
        setQuittanceData((prev) => ({
          ...prev,
          loading: false,
          error: "Failed to load quittance data",
        }));
      }
    };

    fetchQuittanceData();
  }, [dispatch]);

  const options = {
    chart: {
      type: "line",
      height: 250,
      toolbar: {
        show: false,
      },
    },
    stroke: {
      curve: "smooth",
      width: 3,
    },
    colors: ["#556ee6"],
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.7,
        opacityTo: 0.9,
        stops: [0, 90, 100],
      },
    },
    dataLabels: {
      enabled: false,
    },
    xaxis: {
      categories: quittanceData.monthLabels || [],
      title: {
        text: "Month",
      },
    },
    yaxis: {
      title: {
        text: "Number of Quittances",
      },
    },
    tooltip: {
      y: {
        formatter: function (val) {
          return val + " quittances";
        },
      },
    },
  };

  const series = [
    {
      name: "Quittances",
      data: quittanceData.monthlyData || [],
    },
  ];

  if (quittanceData.loading) {
    return (
      <Card className="border-0 shadow-sm h-100" style={{ height: "500px" }}>
        <CardBody className="p-3">
          <div className="text-center">
            <Spinner color="primary" />
            <p className="mt-2">Loading chart data...</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (quittanceData.error) {
    return (
      <Card className="border-0 shadow-sm h-100" style={{ height: "500px" }}>
        <CardBody className="p-3">
          <div className="text-center text-danger">
            <i className="bx bx-error-circle fs-1"></i>
            <p className="mt-2">{quittanceData.error}</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-sm h-100" style={{ height: "150px" }}>
      <CardBody className="p-3">
        <h4 className="card-title mb-3">Quittance Evolution</h4>
        <ReactApexChart
          options={options}
          series={series}
          type="line"
          height={250}
        />
      </CardBody>
    </Card>
  );
};

export default Earning;
