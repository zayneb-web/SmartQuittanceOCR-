import React, { useState } from "react";
import { Card, CardBody, Button, Row, Col, Badge } from "reactstrap";
import { Link } from "react-router-dom";
import ReactApexChart from "react-apexcharts";

const Reports = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("month");

  const reportTypes = [
    {
      title: "Quittance Summary",
      description: "Overview of all processed quittances",
      icon: "bx bx-file-doc",
      color: "primary",
      count: 156,
      trend: "+12%",
      link: "/reports/quittance-summary",
    },
    {
      title: "Processing Analytics",
      description: "OCR processing performance metrics",
      icon: "bx bx-trending-up",
      color: "success",
      count: 89,
      trend: "+8%",
      link: "/reports/processing-analytics",
    },
    {
      title: "Error Reports",
      description: "Failed processing and error analysis",
      icon: "bx bx-error-circle",
      color: "danger",
      count: 23,
      trend: "-5%",
      link: "/reports/error-reports",
    },
    {
      title: "User Activity",
      description: "User engagement and activity metrics",
      icon: "bx bx-user-check",
      color: "info",
      count: 45,
      trend: "+15%",
      link: "/reports/user-activity",
    },
  ];

  const quickReports = [
    {
      title: "Daily Summary",
      icon: "bx bx-calendar",
      period: "Today",
      count: 12,
    },
    {
      title: "Weekly Report",
      icon: "bx bx-calendar-week",
      period: "This Week",
      count: 89,
    },
    {
      title: "Monthly Analytics",
      icon: "bx bx-calendar-month",
      period: "This Month",
      count: 342,
    },
    {
      title: "Yearly Overview",
      icon: "bx bx-calendar-star",
      period: "This Year",
      count: 1247,
    },
  ];

  const chartOptions = {
    chart: {
      type: "area",
      toolbar: { show: false },
      sparkline: { enabled: true },
    },
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 2 },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.7,
        opacityTo: 0.2,
        stops: [0, 100],
      },
    },
    colors: ["#556ee6"],
    xaxis: { categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
    tooltip: { theme: "dark" },
  };

  const chartData = [31, 40, 28, 51, 42, 109, 100];

  return (
    <React.Fragment>
      <Card className="border-0 shadow-sm h-100" style={{ height: "500px" }}>
        <CardBody className="p-3">
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="card-title mb-0">
              <i className="bx bx-bar-chart-alt-2 me-2"></i>
              Reports & Analytics
            </h5>
            <div className="d-flex gap-2">
              <Button size="sm" color="outline-primary">
                <i className="bx bx-download me-1"></i>
                Export
              </Button>
              <Button size="sm" color="primary">
                <i className="bx bx-plus me-1"></i>
                New Report
              </Button>
            </div>
          </div>

          {/* Period Selector */}
          <div className="mb-3">
            <div className="btn-group btn-group-sm" role="group">
              {["week", "month", "quarter", "year"].map((period) => (
                <Button
                  key={period}
                  color={
                    selectedPeriod === period ? "primary" : "outline-primary"
                  }
                  onClick={() => setSelectedPeriod(period)}
                  className="text-capitalize"
                >
                  {period}
                </Button>
              ))}
            </div>
          </div>

          {/* Mini Chart */}
          <div
            className="mb-3 p-2 rounded"
            style={{ backgroundColor: "#f8f9fa" }}
          >
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="mb-0">Processing Trend</h6>
              <Badge color="success">+15%</Badge>
            </div>
            <ReactApexChart
              options={chartOptions}
              series={[{ name: "Processed", data: chartData }]}
              type="area"
              height={60}
            />
          </div>

          {/* Report Types */}
          <div className="mb-3">
            <h6 className="mb-2">
              <i className="bx bx-list-ul me-2"></i>
              Report Types
            </h6>
            <Row className="g-2">
              {reportTypes.map((report, index) => (
                <Col key={index} xs="6">
                  <Link
                    to={report.link}
                    className="d-block p-2 rounded text-decoration-none border"
                    style={{ backgroundColor: "#ffffff" }}
                  >
                    <div className="d-flex align-items-center mb-1">
                      <i
                        className={`bx ${report.icon} fs-4 text-${report.color} me-2`}
                      ></i>
                      <div className="flex-grow-1">
                        <h6 className="mb-0 small fw-bold">{report.title}</h6>
                        <small className="text-muted">
                          {report.description}
                        </small>
                      </div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="fw-bold">{report.count}</span>
                      <Badge
                        color={
                          report.trend.startsWith("+") ? "success" : "danger"
                        }
                        size="sm"
                      >
                        {report.trend}
                      </Badge>
                    </div>
                  </Link>
                </Col>
              ))}
            </Row>
          </div>

          {/* Quick Reports */}
          <div className="mb-3">
            <h6 className="mb-2">
              <i className="bx bx-time me-2"></i>
              Quick Reports
            </h6>
            <div className="row g-2">
              {quickReports.map((report, index) => (
                <div key={index} className="col-6">
                  <div
                    className="p-2 rounded text-center"
                    style={{ backgroundColor: "#f8f9fa" }}
                  >
                    <i
                      className={`bx ${report.icon} fs-4 text-primary mb-1`}
                    ></i>
                    <div className="small fw-bold">{report.title}</div>
                    <div className="small text-muted">{report.period}</div>
                    <div className="fw-bold text-primary">{report.count}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Reports */}
          <div>
            <h6 className="mb-2">
              <i className="bx bx-history me-2"></i>
              Recent Reports
            </h6>
            <div className="recent-reports">
              {[
                {
                  name: "Quittance Summary",
                  date: "2 hours ago",
                  status: "completed",
                },
                {
                  name: "Error Analysis",
                  date: "1 day ago",
                  status: "completed",
                },
                {
                  name: "Weekly Analytics",
                  date: "3 days ago",
                  status: "completed",
                },
              ].map((report, index) => (
                <div
                  key={index}
                  className="d-flex align-items-center mb-2 p-2 rounded"
                  style={{ backgroundColor: "#f8f9fa" }}
                >
                  <div className="flex-grow-1">
                    <div className="small fw-semibold">{report.name}</div>
                    <div className="small text-muted">{report.date}</div>
                  </div>
                  <Badge color="success" size="sm">
                    <i className="bx bx-check me-1"></i>
                    {report.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-3 pt-2 border-top">
            <div className="d-flex justify-content-between align-items-center">
              <small className="text-muted">
                <i className="bx bx-info-circle me-1"></i>
                Last updated: {new Date().toLocaleTimeString()}
              </small>
              <Link to="/reports" className="btn btn-sm btn-outline-primary">
                View All Reports
              </Link>
            </div>
          </div>
        </CardBody>
      </Card>
    </React.Fragment>
  );
};

export default Reports;
