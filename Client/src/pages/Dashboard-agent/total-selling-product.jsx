import React, { useEffect, useState } from "react";
import { Card, CardBody } from "reactstrap";
import ReactApexChart from "react-apexcharts";
import QuittanceService from "../../services/quittanceService";

const getChartOptions = (index) => {
  var options = {
    chart: { sparkline: { enabled: !0 } },
    dataLabels: { enabled: !1 },
    colors: ["#556ee6"],
    plotOptions: {
      radialBar: {
        hollow: { margin: 0, size: "60%" },
        track: { margin: 0 },
        dataLabels: { show: !1 },
      },
    },
  };
  switch (index) {
    case 1:
      options["colors"][0] = "#556ee6"; // processing - blue
      break;
    case 2:
      options["colors"][0] = "#34c38f"; // completed - green
      break;
    case 3:
      options["colors"][0] = "#f46a6a"; // failed - red
      break;
    default:
      break;
  }

  return options;
};

const QuittanceStatus = () => {
  const [quittanceStats, setQuittanceStats] = useState({
    processing: 0,
    completed: 0,
    failed: 0,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const fetchQuittanceStats = async () => {
      try {
        setQuittanceStats((prev) => ({ ...prev, loading: true, error: null }));

        console.log("Fetching quittances for status...");
        const response = await QuittanceService.getQuittances(1, 100);
        console.log("Quittances response for status:", response);
        const quittances = response.quittances || response.data || [];

        // Calculate statistics
        const processing = quittances.filter(
          (quittance) => quittance.status === "processing"
        ).length;
        const completed = quittances.filter(
          (quittance) => quittance.status === "completed"
        ).length;
        const failed = quittances.filter(
          (quittance) => quittance.status === "failed"
        ).length;

        console.log("Status stats:", {
          processing,
          completed,
          failed,
          total: quittances.length,
        });

        setQuittanceStats({
          processing,
          completed,
          failed,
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

    fetchQuittanceStats();
  }, []);

  const total =
    quittanceStats.processing +
    quittanceStats.completed +
    quittanceStats.failed;
  const completedPercentage =
    total > 0 ? Math.round((quittanceStats.completed / total) * 100) : 0;

  const statusData = [
    {
      name: "Processing",
      count: quittanceStats.processing,
      percentage:
        total > 0 ? Math.round((quittanceStats.processing / total) * 100) : 0,
      desc: "Quittances being processed",
      color: "#556ee6",
    },
    {
      name: "Completed",
      count: quittanceStats.completed,
      percentage: completedPercentage,
      desc: "Successfully processed quittances",
      color: "#34c38f",
    },
    {
      name: "Failed",
      count: quittanceStats.failed,
      percentage:
        total > 0 ? Math.round((quittanceStats.failed / total) * 100) : 0,
      desc: "Failed to process quittances",
      color: "#f46a6a",
    },
  ];

  if (quittanceStats.loading) {
    return (
      <Card className="border-0 shadow-sm h-100" style={{ height: "250px" }}>
        <CardBody className="p-3">
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading quittance status...</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (quittanceStats.error) {
    return (
      <Card className="border-0 shadow-sm h-100" style={{ height: "200px" }}>
        <CardBody className="p-3">
          <div className="text-center text-danger">
            <i className="bx bx-error-circle fs-1"></i>
            <p className="mt-2">{quittanceStats.error}</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <React.Fragment>
      <Card className="border-0 shadow-sm h-100" style={{ height: "500px" }}>
        <CardBody className="p-3">
          {/* Header with total count */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="card-title mb-0">
              <i className="bx bx-file-doc me-2"></i>
              Quittance Status
            </h5>
            <div className="text-end">
              <span className="badge bg-primary fs-6">Total: {total}</span>
            </div>
          </div>

          {/* Main success metric */}
          <div
            className="text-center mb-4 p-3 rounded"
            style={{ backgroundColor: "#f8f9fa" }}
          >
            <div className="d-flex align-items-center justify-content-center mb-2">
              <i className="bx bx-check-circle fs-1 text-success me-3"></i>
              <div className="text-start">
                <h4 className="text-success mb-1">Success Rate</h4>
                <h2 className="fw-bold mb-0">{completedPercentage}%</h2>
              </div>
            </div>
            <p className="text-success mb-0 small">
              <i className="bx bx-up-arrow-alt me-1"></i>
              {quittanceStats.completed} out of {total} quittances completed
            </p>
          </div>

          {/* Status breakdown */}
          <div className="status-list mb-3">
            {statusData.map((item, key) => (
              <div
                key={key}
                className="d-flex align-items-center mb-3 p-3 rounded shadow-sm"
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e9ecef",
                }}
              >
                <div className="flex-grow-1">
                  <div className="d-flex align-items-center mb-1">
                    <div
                      className="rounded-circle me-2"
                      style={{
                        width: "12px",
                        height: "12px",
                        backgroundColor: item.color,
                      }}
                    ></div>
                    <h6 className="mb-0 fw-semibold">{item.name}</h6>
                  </div>
                  <p className="text-muted mb-0 small">{item.desc}</p>
                </div>
                <div className="text-end">
                  <div className="d-flex align-items-center">
                    <div className="me-3 text-center">
                      <div className="fw-bold fs-5">{item.count}</div>
                      <div className="small text-muted">{item.percentage}%</div>
                    </div>
                    <div style={{ width: "50px", height: "50px" }}>
                      <ReactApexChart
                        options={getChartOptions(key + 1)}
                        series={[item.percentage]}
                        type="radialBar"
                        height={50}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Additional metrics */}
          <div className="row g-2">
            <div className="col-6">
              <div
                className="p-2 rounded text-center"
                style={{ backgroundColor: "#e3f2fd" }}
              >
                <i className="bx bx-time fs-4 text-info mb-1"></i>
                <div className="small fw-bold text-info">Processing</div>
                <div className="small text-muted">
                  {quittanceStats.processing} active
                </div>
              </div>
            </div>
            <div className="col-6">
              <div
                className="p-2 rounded text-center"
                style={{ backgroundColor: "#fff3e0" }}
              >
                <i className="bx bx-error-circle fs-4 text-warning mb-1"></i>
                <div className="small fw-bold text-warning">Failed</div>
                <div className="small text-muted">
                  {quittanceStats.failed} need attention
                </div>
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div
            className="mt-3 p-2 rounded"
            style={{ backgroundColor: "#f8f9fa" }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <small className="text-muted">
                <i className="bx bx-info-circle me-1"></i>
                Last updated: {new Date().toLocaleTimeString()}
              </small>
              <button className="btn btn-sm btn-outline-primary">
                <i className="bx bx-refresh me-1"></i>
                Refresh
              </button>
            </div>
          </div>
        </CardBody>
      </Card>
    </React.Fragment>
  );
};

export default QuittanceStatus;
