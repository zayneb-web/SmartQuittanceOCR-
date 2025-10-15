import { useState, useEffect } from "react";
import { Card, CardBody } from "reactstrap";
import { Link } from "react-router-dom";
import { getAgents } from "../../api/management";

const AgencyStats = () => {
  const [stats, setStats] = useState({
    totalAgents: 0,
    activeAgents: 0,
    newThisMonth: 0,
    loading: true,
  });

  useEffect(() => {
    const fetchAgencyStats = async () => {
      try {
        setStats((prev) => ({ ...prev, loading: true }));

        // Fetch agents data
        const agentsResponse = await getAgents();
        const agents = agentsResponse.data || [];

        // Calculate statistics
        const totalAgents = agents.length;
        const activeAgents = agents.filter(
          (agent) => agent.status === "active" || agent.isActive
        ).length;

        // Calculate new agents this month
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const newThisMonth = agents.filter((agent) => {
          const createdAt = new Date(agent.createdAt || agent.created_at);
          return (
            createdAt.getMonth() === currentMonth &&
            createdAt.getFullYear() === currentYear
          );
        }).length;

        setStats({
          totalAgents,
          activeAgents,
          newThisMonth,
          loading: false,
        });
      } catch (error) {
        console.error("Error fetching agency stats:", error);
        setStats((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchAgencyStats();
  }, []);

  return (
    <Card className="mini-stats-wid" style={{ height: "90%" }}>
      <CardBody className="d-flex flex-column h-100">
        <div className="d-flex align-items-start flex-grow-1">
          <div className="flex-grow-1">
            <h4 className="mb-2">
              {stats.loading ? (
                <span className="text-muted">Loading...</span>
              ) : (
                stats.totalAgents
              )}
            </h4>
            <p className="text-muted mb-0">Created Agents</p>
            <div className="mt-3">
              <div className="d-flex justify-content-between">
                <span className="text-success">
                  <i className="bx bx-check-circle me-1"></i>
                  {stats.activeAgents} Active
                </span>
                <span className="text-info">
                  <i className="bx bx-plus-circle me-1"></i>+
                  {stats.newThisMonth} this month
                </span>
              </div>
            </div>
          </div>
          <div className="avatar-sm rounded-circle bg-primary align-self-start mini-stat-icon">
            <span className="avatar-title rounded-circle bg-primary">
              <i className="bx bx-user font-size-24"></i>
            </span>
          </div>
        </div>
        <div className="mt-3">
          <Link to="/agents" className="btn btn-sm btn-outline-primary">
            View all agents
          </Link>
        </div>
      </CardBody>
    </Card>
  );
};

export default AgencyStats;
