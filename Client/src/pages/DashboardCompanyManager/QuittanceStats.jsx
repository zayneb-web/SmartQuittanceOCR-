import { useState, useEffect } from "react";
import { Card, CardBody } from "reactstrap";
import { Link } from "react-router-dom";
import QuittanceService from "../../services/quittanceService";

const QuittanceStats = () => {
  const [stats, setStats] = useState({
    totalQuittances: 0,
    thisMonth: 0,
    lastMonth: 0,
    loading: true,
  });

  useEffect(() => {
    const fetchQuittanceStats = async () => {
      try {
        setStats((prev) => ({ ...prev, loading: true }));

        const response = await QuittanceService.getQuittances(1, 1000);
        const quittances = response.quittances || response.data || [];
        const totalQuittances = quittances.length;

        const now = new Date();
        const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const thisMonthQuittances = quittances.filter((quittance) => {
          const quittanceDate = new Date(
            quittance.createdAt || quittance.uploadDate
          );
          return quittanceDate >= thisMonth;
        });
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const nextMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthQuittances = quittances.filter((quittance) => {
          const quittanceDate = new Date(
            quittance.createdAt || quittance.uploadDate
          );
          return quittanceDate >= lastMonth && quittanceDate < nextMonth;
        });

        setStats({
          totalQuittances,
          thisMonth: thisMonthQuittances.length,
          lastMonth: lastMonthQuittances.length,
          loading: false,
        });
      } catch (error) {
        console.error("Error fetching quittance stats:", error);
        setStats((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchQuittanceStats();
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
                stats.totalQuittances
              )}
            </h4>
            <p className="text-muted mb-0">Generated Quittances</p>
            <div className="mt-3">
              <div className="d-flex justify-content-between">
                <span className="text-success">
                  <i className="bx bx-calendar-check me-1"></i>
                  {stats.thisMonth} this month
                </span>
                <span className="text-info">
                  <i className="bx bx-calendar me-1"></i>
                  {stats.lastMonth} last month
                </span>
              </div>
            </div>
          </div>
          <div className="avatar-sm rounded-circle bg-info align-self-start mini-stat-icon">
            <span className="avatar-title rounded-circle bg-info">
              <i className="bx bx-file font-size-24"></i>
            </span>
          </div>
        </div>
        <div className="mt-3">
          <Link to="/quittance-list" className="btn btn-sm btn-outline-info">
            View all quittances
          </Link>
        </div>
      </CardBody>
    </Card>
  );
};

export default QuittanceStats;
