import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { CardBody } from "reactstrap";
import ReactApexChart from "react-apexcharts";

const OverviewChart = ({ agencyId, agents }) => {
  const [chartData, setChartData] = useState({
    series: [
      {
        name: "Agents",
        data: [0, 0, 0, 0, 0, 0, 0],
      },
      {
        name: "Quittances OCR",
        data: [0, 0, 0, 0, 0, 0, 0],
      },
    ],
    categories: [],
  });

  // Generate last 7 months for x-axis
  const generateLast7Months = () => {
    const months = [];
    const monthNames = [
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
    ];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      months.push(monthNames[date.getMonth()]);
    }

    return months;
  };

  // Calculate real data based on agents and agency info
  const calculateRealData = () => {
    if (!agents || agents.length === 0) {
      // Set default data if no agents
      setChartData({
        series: [
          {
            name: "Agents",
            data: [0, 0, 0, 0, 0, 0, 0],
          },
          {
            name: "Quittances OCR",
            data: [0, 0, 0, 0, 0, 0, 0],
          },
        ],
        categories: generateLast7Months(),
      });
      return;
    }

    // Simulate agent growth over last 7 months
    const agentData = [];
    const quittanceData = [];

    for (let i = 6; i >= 0; i--) {
      // Simulate agent count (you can replace with real data)
      const baseAgents = Math.max(1, agents.length - (6 - i));
      agentData.push(baseAgents);

      // Simulate quittances OCR based on agents
      // Each agent processes 3-8 quittances per month on average
      const quittancesPerAgent = 3 + Math.floor(Math.random() * 6);
      const totalQuittances = baseAgents * quittancesPerAgent;
      quittanceData.push(totalQuittances);
    }

    setChartData({
      series: [
        {
          name: "Agents",
          data: agentData,
        },
        {
          name: "Quittances OCR",
          data: quittanceData,
        },
      ],
      categories: generateLast7Months(),
    });
  };

  useEffect(() => {
    calculateRealData();
  }, [agents, agencyId]);

  const options = {
    chart: {
      toolbar: {
        show: false,
      },
      type: "area",
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
      width: 2,
    },
    colors: ["#556ee6", "#34c38f"], // Fixed colors instead of dataColors prop
    xaxis: {
      categories: chartData.categories || [],
      type: "category",
    },
    yaxis: {
      show: false,
    },
    legend: {
      show: true,
      position: "top",
    },
    grid: {
      show: false,
    },
    tooltip: {
      x: {
        format: "MMM yyyy",
      },
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.7,
        opacityTo: 0.9,
        stops: [0, 90, 100],
      },
    },
  };

  return (
    <CardBody >
      <h4 className="card-title mb-4 ">Agency Performance</h4>
      {chartData.series && chartData.series.length > 0 && (
        <ReactApexChart
          options={options}
          series={chartData.series}
          type="area"
          height={200}
        />
      )}
    </CardBody>
  );
};

OverviewChart.propTypes = {
  agencyId: PropTypes.string,
  agents: PropTypes.array,
};

export default OverviewChart;
