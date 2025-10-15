import { useState, useEffect } from "react";
import { Card, CardBody, Spinner } from "reactstrap";
import ReactApexChart from "react-apexcharts";
import { getAgents } from "../../api/management";
import QuittanceService from "../../services/quittanceService";

const AgentPerformance = () => {
  const [agentData, setAgentData] = useState({
    topAgents: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const fetchAgentPerformance = async () => {
      try {
        setAgentData((prev) => ({ ...prev, loading: true, error: null }));

        console.log("Fetching agents for performance...");
        const agentsResponse = await getAgents();
        console.log("Agents response for performance:", agentsResponse);
        const agents = agentsResponse.data || [];

        console.log("Fetching quittances for performance...");
        const quittancesResponse = await QuittanceService.getQuittances(1, 100);
        console.log("Quittances response for performance:", quittancesResponse);
        const quittances =
          quittancesResponse.quittances || quittancesResponse.data || [];

        // Calculate quittance count for each agent
        const agentsWithQuittanceCount = agents.map((agent) => {
          const quittanceCount = quittances.filter(
            (quittance) =>
              quittance.agentId === agent._id || quittance.agent === agent._id
          ).length;

          return {
            ...agent,
            quittanceCount,
          };
        });

        // Sort by quittance count and get top 5
        const topAgents = agentsWithQuittanceCount
          .sort((a, b) => b.quittanceCount - a.quittanceCount)
          .slice(0, 5);

        setAgentData({
          topAgents,
          loading: false,
          error: null,
        });
      } catch (error) {
        console.error("Error fetching agent performance:", error);
        setAgentData((prev) => ({
          ...prev,
          loading: false,
          error: "Failed to load agent performance data",
        }));
      }
    };

    fetchAgentPerformance();
  }, []);

  const options = {
    chart: {
      type: "bar",
      height: 350,
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: "70%",
        distributed: true,
      },
    },
    colors: ["#556ee6", "#34c38f", "#f46a6a", "#50a5f1", "#f1b44c"],
    dataLabels: {
      enabled: true,
      textAnchor: "start",
      style: {
        colors: ["#fff"],
      },
      formatter: function (val) {
        return val + " quittances";
      },
      offsetX: 0,
    },
    xaxis: {
      categories: agentData.topAgents.map(
        (agent) => agent.fullName || agent.name || "Unknown Agent"
      ),
    },
    yaxis: {
      labels: {
        show: false,
      },
    },
    title: {
      text: "Top Agents by Quittance Count",
      align: "center",
      floating: true,
    },
    subtitle: {
      text: "Performance based on quittance processing",
      align: "center",
    },
    tooltip: {
      theme: "dark",
      x: {
        show: false,
      },
      y: {
        title: {
          formatter: function () {
            return "Quittances: ";
          },
        },
      },
    },
  };

  const series = [
    {
      name: "Quittances",
      data: agentData.topAgents.map((agent) => agent.quittanceCount),
    },
  ];

  if (agentData.loading) {
    return (
      <Card>
        <CardBody>
          <div className="text-center">
            <Spinner color="primary" />
            <p className="mt-2">Loading agent performance data...</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (agentData.error) {
    return (
      <Card>
        <CardBody>
          <div className="text-center text-danger">
            <i className="bx bx-error-circle fs-1"></i>
            <p className="mt-2">{agentData.error}</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardBody>
        <h4 className="card-title mb-4">Agent Performance</h4>
        <ReactApexChart
          options={options}
          series={series}
          type="bar"
          height={350}
        />
      </CardBody>
    </Card>
  );
};

export default AgentPerformance;
