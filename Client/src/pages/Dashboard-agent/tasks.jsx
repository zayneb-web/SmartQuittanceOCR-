import React from "react";
import { Col, Card, CardBody, Row, Badge } from "reactstrap";
import { Link } from "react-router-dom";

const QuickActions = () => {
  const quickActions = [
    {
      title: "Upload Quittance",
      description: "Upload new quittance documents",
      icon: "bx bx-upload",
      color: "primary",
      link: "/quittance/import",
      badge: "New",
    },
    {
      title: "View Quittances",
      description: "Browse all quittance records",
      icon: "bx bx-show",
      color: "success",
      link: "/quittance-list",
    },
    {
      title: "Agent Management",
      description: "Manage agent accounts",
      icon: "bx bx-user-plus",
      color: "info",
      link: "/agents",
    },
    {
      title: "Reports",
      description: "Generate performance reports",
      icon: "bx bx-bar-chart-alt-2",
      color: "warning",
      link: "/reports",
    },
    {
      title: "Agency",
      description: "Manage agency information",
      icon: "bx bx-building",
      color: "secondary",
      link: "/agency-overview/:id",
    },
    {
      title: "Help & Support",
      description: "Get help and contact support",
      icon: "bx bx-help-circle",
      color: "danger",
      link: "/help-support",
    },
  ];

  const recentStats = [
    {
      label: "Quittances Today",
      value: "12",
      change: "+3",
      changeType: "positive",
      icon: "bx bx-file",
    },
    {
      label: "Active Agents",
      value: "8",
      change: "+1",
      changeType: "positive",
      icon: "bx bx-user-check",
    },
    {
      label: "Pending Reviews",
      value: "5",
      change: "-2",
      changeType: "negative",
      icon: "bx bx-time",
    },
  ];

  return (
    <React.Fragment>
      <Card className="border-0 shadow-sm h-100" style={{ height: "500px" }}>
        <CardBody className="p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="card-title mb-0">Quick Actions</h4>
            <Badge color="primary" className="badge-soft-primary">
              Agent Dashboard
            </Badge>
          </div>

          {/* Quick Stats */}
          <div className="mb-4">
            <h6 className="text-muted mb-3">Today&apos;s Overview</h6>
            <Row>
              {recentStats.map((stat, index) => (
                <Col key={index} xs={4} className="text-center">
                  <div className="p-2">
                    <div className="avatar-sm mx-auto mb-2">
                      <div
                        className={`avatar-title bg-${
                          stat.changeType === "positive" ? "success" : "warning"
                        }-subtle text-${
                          stat.changeType === "positive" ? "success" : "warning"
                        } rounded-circle`}
                      >
                        <i className={`${stat.icon} fs-4`}></i>
                      </div>
                    </div>
                    <h5 className="mb-1 fw-bold">{stat.value}</h5>
                    <p className="text-muted small mb-0">{stat.label}</p>
                    <small
                      className={`text-${
                        stat.changeType === "positive" ? "success" : "danger"
                      } fw-medium`}
                    >
                      {stat.change}
                    </small>
                  </div>
                </Col>
              ))}
            </Row>
          </div>

          {/* Quick Actions Grid */}
          <div className="quick-actions-grid">
            <h6 className="text-muted mb-3">Quick Actions</h6>
            <Row>
              {quickActions.map((action, index) => (
                <Col key={index} xs={6} className="mb-3">
                  <Link to={action.link} className="text-decoration-none">
                    <div
                      className="quick-action-card p-3 rounded border text-center h-100"
                      style={{
                        backgroundColor: "#f8f9fa",
                        transition: "all 0.3s ease",
                        cursor: "pointer",
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.transform = "translateY(-2px)";
                        e.target.style.boxShadow =
                          "0 4px 12px rgba(0,0,0,0.15)";
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = "translateY(0)";
                        e.target.style.boxShadow = "none";
                      }}
                    >
                      <div className={`avatar-sm mx-auto mb-2`}>
                        <div
                          className={`avatar-title bg-${action.color}-subtle text-${action.color} rounded-circle`}
                        >
                          <i className={`${action.icon} fs-4`}></i>
                        </div>
                      </div>
                      <h6 className="mb-1 fw-semibold text-dark">
                        {action.title}
                      </h6>
                      <p className="text-muted small mb-0">
                        {action.description}
                      </p>
                      {action.badge && (
                        <Badge
                          color="danger"
                          className="badge-soft-danger mt-1"
                        >
                          {action.badge}
                        </Badge>
                      )}
                    </div>
                  </Link>
                </Col>
              ))}
            </Row>
          </div>
        </CardBody>
      </Card>
    </React.Fragment>
  );
};

export default QuickActions;
