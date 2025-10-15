import { useState, useEffect } from "react";
import { Card, CardBody, CardTitle } from "reactstrap";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { getAgents, getAgencies } from "../../api/management";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const AgencyGrowthChart = () => {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAgencyGrowth = async () => {
      try {
        setLoading(true);

        // Fetch agents and agencies data
        const [agentsResponse, agenciesResponse] = await Promise.all([
          getAgents(),
          getAgencies(),
        ]);

        const agents = agentsResponse.data || [];
        const agencies = agenciesResponse.data || [];

        // Calculate monthly growth for the last 12 months
        const monthlyData = {
          newAgents: {},
          activeAgencies: {},
        };

        const months = [];
        // Generate last 12 months
        for (let i = 11; i >= 0; i--) {
          const date = new Date();
          date.setMonth(date.getMonth() - i);
          const monthKey = date.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          });
          months.push(monthKey);
          monthlyData.newAgents[monthKey] = 0;
          monthlyData.activeAgencies[monthKey] = 0;
        }

        // Count new agents by month
        agents.forEach((agent) => {
          const createdAt = new Date(agent.createdAt || agent.created_at);
          const monthKey = createdAt.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          });
          if (monthlyData.newAgents[monthKey] !== undefined) {
            monthlyData.newAgents[monthKey]++;
          }
        });

        // Count active agencies by month (simplified - using current status)
        const activeAgencyCount = agencies.filter(
          (agency) => agency.status === "active" || agency.isActive
        ).length;

        // Distribute active agencies across months (simplified approach)
        months.forEach((month) => {
          monthlyData.activeAgencies[month] = activeAgencyCount;
        });

        const data = {
          labels: months,
          datasets: [
            {
              label: "New Agents",
              data: months.map((month) => monthlyData.newAgents[month]),
              backgroundColor: "rgba(54, 162, 235, 0.8)",
              borderColor: "rgba(54, 162, 235, 1)",
              borderWidth: 1,
            },
            {
              label: "Active Agencies",
              data: months.map((month) => monthlyData.activeAgencies[month]),
              backgroundColor: "rgba(75, 192, 192, 0.8)",
              borderColor: "rgba(75, 192, 192, 1)",
              borderWidth: 1,
            },
          ],
        };

        setChartData(data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching agency growth data:", error);
        setLoading(false);
      }
    };

    fetchAgencyGrowth();
  }, []);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          boxWidth: 12,
          padding: 10,
          font: {
            size: 11,
          },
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
          text: "Number of agencies",
          font: {
            size: 11,
          },
        },
        ticks: {
          font: {
            size: 10,
          },
        },
      },
      x: {
        title: {
          display: true,
          text: "Month",
          font: {
            size: 11,
          },
        },
        ticks: {
          font: {
            size: 10,
          },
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
        <CardTitle className="mb-3">
          <h5 className="card-title mb-0">
            <i className="bx bx-trending-up me-2"></i>
            Agency Growth by Month
          </h5>
        </CardTitle>
        <div style={{ height: "250px" }}>
          {chartData && <Bar data={chartData} options={options} />}
        </div>
      </CardBody>
    </Card>
  );
};

export default AgencyGrowthChart;
