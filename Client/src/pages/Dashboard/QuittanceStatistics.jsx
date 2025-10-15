import { useState, useEffect } from "react";
import { Card, CardBody, Row, Col, Spinner, Alert } from "reactstrap";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import QuittanceStatisticsService from "../../services/quittanceStatisticsService";

const QuittanceStatistics = ({ period }) => {
  const [statistics, setStatistics] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStatistics();
  }, [period]);

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await QuittanceStatisticsService.getChartData(period);
      setStatistics(response.statistics);
      setChartData(response.chartData);
    } catch (error) {
      console.error("Error fetching quittance statistics:", error);
      setError("Failed to load quittance statistics");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      processed: "#28a745",
      validated: "#007bff",
      failed: "#dc3545",
    };
    return colors[status] || "#6c757d";
  };

  const getStatusText = (status) => {
    const texts = {
      processed: "Processed",
      validated: "Validated",
      failed: "Failed",
    };
    return texts[status] || status;
  };

  // Filter to only show the 3 main statuses
  const getFilteredStatusCounts = (statusCounts) => {
    const allowedStatuses = ["processed", "validated", "failed"];
    const filtered = {};

    allowedStatuses.forEach((status) => {
      filtered[status] = statusCounts[status] || 0;
    });

    return filtered;
  };

  if (loading) {
    return (
      <Card>
        <CardBody>
          <div className="text-center">
            <Spinner color="primary" />
            <p className="mt-2">Loading quittance statistics...</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardBody>
          <Alert color="danger">
            <h4>Error</h4>
            <p>{error}</p>
            <button
              className="btn btn-primary btn-sm"
              onClick={fetchStatistics}
            >
              Retry
            </button>
          </Alert>
        </CardBody>
      </Card>
    );
  }

  if (!statistics || !chartData) {
    return (
      <Card>
        <CardBody>
          <Alert color="info">
            <h4>No Data</h4>
            <p>No quittance statistics available for the selected period.</p>
          </Alert>
        </CardBody>
      </Card>
    );
  }

  return (
    <div>
      {/* Compact Summary Cards */}
      <Row className="mb-3">
        <Col md={3}>
          <Card className="mini-stats-wid">
            <CardBody className="p-3">
              <div className="d-flex">
                <div className="flex-grow-1">
                  <p className="text-muted fw-medium mb-1">Total Quittances</p>
                  <h4 className="mb-0">{statistics.total}</h4>
                </div>
                <div className="flex-shrink-0 align-self-center">
                  <div className="mini-stat-icon avatar-sm rounded-circle bg-primary">
                    <span className="avatar-title">
                      <i className="bx bx-file font-size-18"></i>
                    </span>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="mini-stats-wid">
            <CardBody className="p-3">
              <div className="d-flex">
                <div className="flex-grow-1">
                  <p className="text-muted fw-medium mb-1">Total Premium</p>
                  <h4 className="mb-0">
                    {statistics.financial.totalPremium.toLocaleString()} TND
                  </h4>
                </div>
                <div className="flex-shrink-0 align-self-center">
                  <div className="mini-stat-icon avatar-sm rounded-circle bg-success">
                    <span className="avatar-title">
                      <i className="bx bx-dollar font-size-18"></i>
                    </span>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="mini-stats-wid">
            <CardBody className="p-3">
              <div className="d-flex">
                <div className="flex-grow-1">
                  <p className="text-muted fw-medium mb-1">Average Premium</p>
                  <h4 className="mb-0">
                    {statistics.financial.averagePremium.toLocaleString()} TND
                  </h4>
                </div>
                <div className="flex-shrink-0 align-self-center">
                  <div className="mini-stat-icon avatar-sm rounded-circle bg-info">
                    <span className="avatar-title">
                      <i className="bx bx-wallet font-size-18"></i>
                    </span>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="mini-stats-wid">
            <CardBody className="p-3">
              <div className="d-flex">
                <div className="flex-grow-1">
                  <p className="text-muted fw-medium mb-1">Companies</p>
                  <h4 className="mb-0">{statistics.company.totalCompanies}</h4>
                </div>
                <div className="flex-shrink-0 align-self-center">
                  <div className="mini-stat-icon avatar-sm rounded-circle bg-warning">
                    <span className="avatar-title">
                      <i className="bx bx-building font-size-18"></i>
                    </span>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </Col>
      </Row>

      {/* Ultra Compact Charts Row */}
      <Row className="mb-2">
        <Col xl={6}>
          <Card>
            <CardBody className="p-2">
              <h6 className="card-title mb-2" style={{ fontSize: "0.9rem" }}>
                Status Distribution
              </h6>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie
                    data={Object.entries(
                      getFilteredStatusCounts(statistics.status.counts)
                    )
                      .filter(([status, count]) => count > 0)
                      .map(([status, count]) => ({
                        name: getStatusText(status),
                        value: count,
                        color: getStatusColor(status),
                      }))}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={45}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {Object.entries(
                      getFilteredStatusCounts(statistics.status.counts)
                    )
                      .filter(([status, count]) => count > 0)
                      .map(([status], index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={getStatusColor(status)}
                        />
                      ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              {/* Legend for the 3 main statuses */}
              <div className="mt-2">
                <div className="d-flex flex-wrap justify-content-center gap-3">
                  {Object.entries(
                    getFilteredStatusCounts(statistics.status.counts)
                  ).map(([status, count]) => (
                    <div key={status} className="d-flex align-items-center">
                      <div
                        className="me-1"
                        style={{
                          width: "12px",
                          height: "12px",
                          backgroundColor: getStatusColor(status),
                          borderRadius: "50%",
                        }}
                      ></div>
                      <small className="text-muted">
                        {getStatusText(status)}: {count}
                      </small>
                    </div>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>
        </Col>
        <Col xl={6}>
          <Card>
            <CardBody className="p-2">
              <h6 className="card-title mb-2" style={{ fontSize: "0.9rem" }}>
                Quittances Over Time
              </h6>
              <ResponsiveContainer width="100%" height={170}>
                <LineChart
                  data={chartData.timeChart.labels.map((label, index) => ({
                    name: label,
                    count: chartData.timeChart.datasets[0].data[index],
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#007bff"
                    strokeWidth={2}
                    name="Quittances"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default QuittanceStatistics;
