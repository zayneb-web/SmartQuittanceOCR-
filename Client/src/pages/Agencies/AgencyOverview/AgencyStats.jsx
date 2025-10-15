import PropTypes from "prop-types";
import { Card, CardBody, Col, Row } from "reactstrap";
import { useState, useEffect } from "react";
import QuittanceService from "../../../services/quittanceService";

const AgencyStats = ({ agency, agents, company }) => {
  const [quittanceStats, setQuittanceStats] = useState({
    totalQuittances: 0,
    successRate: 0,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const fetchQuittanceStats = async () => {
      try {
        setQuittanceStats((prev) => ({ ...prev, loading: true, error: null }));

        // Get all quittances for this agency's agents
        const response = await QuittanceService.getQuittances(1, 1000); // Get more quittances for accurate calculation
        const quittances = response.quittances || response.data || [];

        // Filter quittances for this agency's agents
        const agencyAgentIds = agents?.map((agent) => agent._id) || [];
        const agencyQuittances = quittances.filter(
          (quittance) =>
            agencyAgentIds.includes(quittance.agentId) ||
            agencyAgentIds.includes(quittance.agent)
        );

        // Calculate success rate
        const totalQuittances = agencyQuittances.length;
        const successfulQuittances = agencyQuittances.filter(
          (quittance) =>
            quittance.status === "completed" || quittance.status === "validated"
        ).length;

        const successRate =
          totalQuittances > 0
            ? Math.round((successfulQuittances / totalQuittances) * 100)
            : 0;

        setQuittanceStats({
          totalQuittances,
          successRate,
          loading: false,
          error: null,
        });
      } catch (error) {
        console.error("Error fetching quittance stats:", error);
        setQuittanceStats((prev) => ({
          ...prev,
          loading: false,
          error: "Failed to load quittance statistics",
        }));
      }
    };

    if (agents && agents.length > 0) {
      fetchQuittanceStats();
    } else {
      setQuittanceStats((prev) => ({ ...prev, loading: false }));
    }
  }, [agents]);

  const stats = {
    totalAgents: agents?.length || 0,
    activeAgents:
      agents?.filter((agent) => agent.status === "ACTIVE")?.length || 0,
    totalQuittances: quittanceStats.totalQuittances,
    successRate: quittanceStats.successRate,
  };

  return (
    <Card className="mb-4">
      <CardBody>
        <h4 className="card-title mb-4">Agency Statistics</h4>
        <Row>
          <Col lg={3} md={6}>
            <div className="text-center">
              <div className="avatar-sm mx-auto mb-3">
                <div className="avatar-title bg-primary rounded-circle">
                  <i className="mdi mdi-account-group text-white fs-4"></i>
                </div>
              </div>
              <h4 className="mb-1">{stats.totalAgents}</h4>
              <p className="text-muted mb-0">Total Agents</p>
            </div>
          </Col>

          <Col lg={3} md={6}>
            <div className="text-center">
              <div className="avatar-sm mx-auto mb-3">
                <div className="avatar-title bg-success rounded-circle">
                  <i className="mdi mdi-account-check text-white fs-4"></i>
                </div>
              </div>
              <h4 className="mb-1">{stats.activeAgents}</h4>
              <p className="text-muted mb-0">Active Agents</p>
            </div>
          </Col>

          <Col lg={3} md={6}>
            <div className="text-center">
              <div className="avatar-sm mx-auto mb-3">
                <div className="avatar-title bg-warning rounded-circle">
                  <i className="mdi mdi-file-document text-white fs-4"></i>
                </div>
              </div>
              <h4 className="mb-1">{stats.totalQuittances}</h4>
              <p className="text-muted mb-0">Quittances OCR</p>
            </div>
          </Col>

          <Col lg={3} md={6}>
            <div className="text-center">
              <div className="avatar-sm mx-auto mb-3">
                <div className="avatar-title bg-info rounded-circle">
                  <i className="mdi mdi-chart-line text-white fs-4"></i>
                </div>
              </div>
              {quittanceStats.loading ? (
                <div
                  className="spinner-border spinner-border-sm text-primary"
                  role="status"
                >
                  <span className="visually-hidden">Loading...</span>
                </div>
              ) : quittanceStats.error ? (
                <h4 className="mb-1 text-danger">--</h4>
              ) : (
                <h4 className="mb-1">{stats.successRate}%</h4>
              )}
              <p className="text-muted mb-0">Success Rate</p>
              {quittanceStats.error && (
                <small className="text-danger d-block mt-1">
                  {quittanceStats.error}
                </small>
              )}
            </div>
          </Col>
        </Row>

        {/* Additional Info */}
        <Row className="mt-4">
          <Col lg={6}>
            <div className="d-flex align-items-center p-3 bg-light rounded">
              <i className="mdi mdi-domain text-primary fs-3 me-3"></i>
              <div>
                <h6 className="mb-1">Company</h6>
                <p className="mb-0 text-muted">{company?.nom || "N/A"}</p>
              </div>
            </div>
          </Col>
          <Col lg={6}>
            <div className="d-flex align-items-center p-3 bg-light rounded">
              <i className="mdi mdi-calendar text-success fs-3 me-3"></i>
              <div>
                <h6 className="mb-1">Created</h6>
                <p className="mb-0 text-muted">
                  {agency?.createdAt
                    ? new Date(agency.createdAt).toLocaleDateString("fr-FR")
                    : "N/A"}
                </p>
              </div>
            </div>
          </Col>
        </Row>
      </CardBody>
    </Card>
  );
};

AgencyStats.propTypes = {
  agency: PropTypes.object,
  agents: PropTypes.array,
  company: PropTypes.object,
};

export default AgencyStats;
