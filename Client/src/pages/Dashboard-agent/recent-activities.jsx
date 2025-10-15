import { useState, useEffect } from "react";
import { Card, CardBody, Spinner } from "reactstrap";
import { getAgents } from "../../api/management";
import QuittanceService from "../../services/quittanceService";

const RecentActivities = () => {
  const [activities, setActivities] = useState({
    data: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setActivities((prev) => ({ ...prev, loading: true, error: null }));

        console.log("Fetching agents for activities...");
        const agentsResponse = await getAgents();
        console.log("Agents response for activities:", agentsResponse);
        const agents = agentsResponse.data || [];

        console.log("Fetching quittances for activities...");
        const quittancesResponse = await QuittanceService.getQuittances(1, 100);
        console.log("Quittances response for activities:", quittancesResponse);
        const quittances =
          quittancesResponse.quittances || quittancesResponse.data || [];

        // Generate activity data from quittances and agents
        const activityData = [];

        // Add quittance activities
        quittances.slice(0, 10).forEach((quittance) => {
          const agent = agents.find(
            (a) => a._id === quittance.agentId || a._id === quittance.agent
          );

          activityData.push({
            id: quittance._id,
            type: "quittance",
            title: `Quittance ${
              quittance.status === "processed" ? "Processed" : "Uploaded"
            }`,
            description: `Quittance ${quittance._id?.slice(-6) || "N/A"} was ${
              quittance.status === "processed"
                ? "successfully processed"
                : "uploaded"
            }`,
            agent: agent?.fullName || agent?.name || "Unknown Agent",
            timestamp:
              quittance.createdAt || quittance.uploadDate || new Date(),
            status: quittance.status,
            icon:
              quittance.status === "processed"
                ? "bx bx-check-circle text-success"
                : "bx bx-upload text-primary",
          });
        });

        // Add agent activities
        agents.slice(0, 5).forEach((agent) => {
          activityData.push({
            id: agent._id,
            type: "agent",
            title: "Agent Activity",
            description: `${agent.fullName || agent.name || "Agent"} ${
              agent.isActive ? "logged in" : "went offline"
            }`,
            agent: agent.fullName || agent.name || "Unknown Agent",
            timestamp: agent.lastLogin || agent.updatedAt || new Date(),
            status: agent.isActive ? "active" : "inactive",
            icon: agent.isActive
              ? "bx bx-user-check text-success"
              : "bx bx-user-x text-warning",
          });
        });

        // Sort by timestamp (most recent first)
        activityData.sort(
          (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
        );

        setActivities({
          data: activityData.slice(0, 10),
          loading: false,
          error: null,
        });
      } catch (error) {
        console.error("Error fetching activities:", error);
        setActivities((prev) => ({
          ...prev,
          loading: false,
          error: "Failed to load activities",
        }));
      }
    };

    fetchActivities();
  }, []);

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (activities.loading) {
    return (
      <Card>
        <CardBody>
          <div className="text-center">
            <Spinner color="primary" />
            <p className="mt-2">Loading activities...</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (activities.error) {
    return (
      <Card>
        <CardBody>
          <div className="text-center text-danger">
            <i className="bx bx-error-circle fs-1"></i>
            <p className="mt-2">{activities.error}</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (activities.data.length === 0) {
    return (
      <Card>
        <CardBody>
          <div className="text-center text-muted">
            <i className="bx bx-info-circle fs-1"></i>
            <p className="mt-2">No recent activities found</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-sm h-100" style={{ height: "150px" }}>
      <CardBody className="p-3">
        <h5 className="card-title mb-3 d-flex align-items-center">
          <i className="bx bx-time-five me-2 text-primary"></i>
          Recent Activities
        </h5>

        <div className="activity-feed">
          {activities.data.map((activity, index) => (
            <div
              key={activity.id || index}
              className="activity-item d-flex align-items-start mb-3 p-2 rounded"
              style={{ backgroundColor: "#f8f9fa" }}
            >
              <div className="activity-icon me-3 mt-1">
                <i className={`${activity.icon} fs-5`}></i>
              </div>
              <div className="activity-content flex-grow-1">
                <h6 className="mb-1 fw-semibold">{activity.title}</h6>
                <p className="text-muted mb-1 small">{activity.description}</p>
                <div className="d-flex justify-content-between align-items-center">
                  <small className="text-muted">
                    <i className="bx bx-user me-1"></i>
                    {activity.agent}
                  </small>
                  <small className="text-muted fw-medium">
                    {formatTimeAgo(activity.timestamp)}
                  </small>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
};

export default RecentActivities;
