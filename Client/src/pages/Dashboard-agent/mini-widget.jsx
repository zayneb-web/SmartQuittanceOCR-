import React, { useState, useEffect } from "react";
import { Col, Card, CardBody, Spinner } from "reactstrap";
import { getAgents } from "../../api/management";
import QuittanceService from "../../services/quittanceService";

const MiniWidget = () => {
  const [stats, setStats] = useState({
    totalAgents: 0,
    activeAgents: 0,
    totalQuittances: 0,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const fetchAgencyStats = async () => {
      try {
        setStats((prev) => ({ ...prev, loading: true, error: null }));

        console.log("Fetching agents...");
        const agentsResponse = await getAgents();
        console.log("Agents response:", agentsResponse);
        const agents = agentsResponse.data || [];

        console.log("Fetching quittances...");
        const quittancesResponse = await QuittanceService.getQuittances(1, 100);
        console.log("Quittances response:", quittancesResponse);
        const quittances =
          quittancesResponse.quittances || quittancesResponse.data || [];

        // Calculate statistics
        const totalAgents = agents.length;
        const activeAgents = agents.filter(
          (agent) => agent.status === "active" || agent.isActive
        ).length;
        const totalQuittances = quittances.length;

        console.log("Calculated stats:", {
          totalAgents,
          activeAgents,
          totalQuittances,
        });

        setStats({
          totalAgents,
          activeAgents,
          totalQuittances,
          loading: false,
          error: null,
        });
      } catch (error) {
        console.error("Error fetching agency stats:", error);
        setStats((prev) => ({
          ...prev,
          loading: false,
          error: "Failed to load statistics",
        }));
      }
    };

    fetchAgencyStats();
  }, []);

  const reports = [
    {
      icon: "bx bx-user",
      title: "Total Agents",
      value: stats.loading ? (
        <Spinner size="sm" />
      ) : (
        stats.totalAgents.toLocaleString()
      ),
      badgeValue:
        stats.activeAgents > 0
          ? `${Math.round((stats.activeAgents / stats.totalAgents) * 100)}%`
          : "0%",
      color: "success",
      desc: `${stats.activeAgents} Active`,
    },
    {
      icon: "bx bx-file",
      title: "Quittances",
      value: stats.loading ? (
        <Spinner size="sm" />
      ) : (
        stats.totalQuittances.toLocaleString()
      ),
      badgeValue: "+ 12%",
      color: "success",
      desc: "This month",
    },
    {
      icon: "bx bx-trending-up",
      title: "Success Rate",
      value: stats.loading ? <Spinner size="sm" /> : "95%",
      badgeValue: "+ 2%",
      color: "success",
      desc: "From last month",
    },
  ];

  if (stats.error) {
    return (
      <Col sm="12">
        <Card>
          <CardBody>
            <div className="text-center text-danger">
              <i className="bx bx-error-circle fs-1"></i>
              <p className="mt-2">{stats.error}</p>
            </div>
          </CardBody>
        </Card>
      </Col>
    );
  }

  return (
    <React.Fragment>
      {reports.map((report, key) => (
        <Col lg="4" md="6" sm="12" key={key}>
          <Card className="mini-stats-wid">
            <CardBody>
              <div className="d-flex align-items-center mb-3">
                <div className="avatar-xs me-3">
                  <span className="avatar-title rounded-circle bg-primary-subtle text-primary font-size-18">
                    <i className={report.icon} />
                  </span>
                </div>
                <h5 className="font-size-14 mb-0">{report.title}</h5>
              </div>
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <h4 className="mb-0">{report.value}</h4>
                  <p className="text-muted mb-0">{report.desc}</p>
                </div>
                <div className="flex-shrink-0">
                  <span className={`badge bg-${report.color} font-size-12`}>
                    {report.badgeValue}
                  </span>
                </div>
              </div>
            </CardBody>
          </Card>
        </Col>
      ))}
    </React.Fragment>
  );
};

export default MiniWidget;
