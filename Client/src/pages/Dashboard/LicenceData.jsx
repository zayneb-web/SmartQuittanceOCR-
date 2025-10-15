import { useEffect, useState } from "react";
import {
  Card,
  CardBody,
  CardTitle,
  Progress,
  Spinner,
  Alert,
} from "reactstrap";
import { getAllLicenses } from "../../services/licenseService";

const statusLabels = {
  paid: "Paid",
  pending: "Pending",
  rejected: "Rejected",
  expired: "Expired",
};

const statusColors = {
  paid: "success",
  pending: "warning",
  rejected: "danger",
  expired: "secondary",
};

const LicenceOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getAllLicenses()
      .then((res) => {
        // Assuming res.data is an array of licenses
        const licenses = res.data;
        // Count by status
        const counts = { paid: 0, pending: 0, rejected: 0, expired: 0 };
        licenses.forEach((lic) => {
          const status = lic.status?.toLowerCase();
          if (counts[status] !== undefined) counts[status]++;
        });
        setStats(counts);
      })
      .catch((err) => {
        console.log(err);
        setError("Failed to load license statistics");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner color="primary" className="m-5" />;
  if (error) return <Alert color="danger">{error}</Alert>;
  if (!stats) return null;

  const total = Object.values(stats).reduce((sum, count) => sum + count, 0);

  return (
    <Card style={{ borderRadius: 12 }}>
      <CardBody>
        <CardTitle className="mb-2">License Statistics</CardTitle>
        <div className="text-center">
          <div className="mb-2">
            <i className="bx bx-id-card text-info display-4" />
          </div>
          <h3>{total}</h3>
          <p>Total licenses</p>
        </div>
        <div className="table-responsive mt-4">
          <table className="table align-middle table-nowrap mb-0">
            <tbody>
              {Object.keys(stats).map((key) => (
                <tr
                  key={key}
                  className={key === "expired" ? "table-warning" : ""}
                >
                  <td style={{ width: "30%" }}>
                    <p className="mb-0">{statusLabels[key]}</p>
                  </td>
                  <td style={{ width: "25%" }}>
                    <h5 className="mb-0">{stats[key]}</h5>
                  </td>
                  <td>
                    <Progress
                      value={total ? (stats[key] / total) * 100 : 0}
                      color={statusColors[key]}
                      className="bg-transparent progress-sm"
                      size="sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
};

export default LicenceOverview;
