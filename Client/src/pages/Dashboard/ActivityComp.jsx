import React, { useState, useEffect } from "react";
import { Card, CardBody, CardTitle, Spinner } from "reactstrap";
import { activityService } from "../../services/activityService";
import { Link } from "react-router-dom";

const PAGE_SIZE = 3;

const ActivityComp = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchActivities(0, true);
  }, []);

  const fetchActivities = async (skipValue = 0, initial = false) => {
    try {
      setLoading(true);

      // For dashboard, we want recent activities, so use getAllActivities with page 1
      const page = Math.floor(skipValue / PAGE_SIZE) + 1;
      const response = await activityService.getAllActivities(page, PAGE_SIZE);

      // Handle both array and object responses
      let data;
      console.log("ActivityComp - API Response:", response);
      console.log("ActivityComp - Response type:", typeof response);

      if (Array.isArray(response)) {
        data = response;
      } else {
        data = response.activities || [];
      }

      console.log("ActivityComp - Activities data:", data);
      console.log("ActivityComp - Activities count:", data.length);

      // For dashboard, always show only the first 3 activities
      if (initial) {
        setActivities(data.slice(0, PAGE_SIZE));
      } else {
        setActivities((prev) => [...prev, ...data.slice(0, PAGE_SIZE)]);
      }
    } catch (err) {
      console.error("Error fetching activities:", err);
      setError("Failed to load activities");
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      // Admin
      case "admin_added":
        return "bx-user-plus";
      case "admin_deleted":
        return "bx bx-trash-alt";
      case "admin_updated":
        return "bx bx-edit";

      // Company Manager
      case "company_manager_added":
        return "bx-user-plus";
      case "company_manager_deleted":
        return "bx bx-trash-alt";
      case "company_manager_updated":
        return "bx bx-edit";

      // Finance Manager
      case "finance_manager_added":
        return "bx-money";
      case "finance_manager_deleted":
        return "bx bx-trash-alt";
      case "finance_manager_updated":
        return "bx bx-edit";

      // Company
      case "company_added":
        return "bx-building";
      case "company_deleted":
        return "bx bx-trash-alt";
      case "company_updated":
        return "bx bx-edit";

      // Agency
      case "agency_added":
        return "bx-store";
      case "agency_deleted":
        return "bx bx-trash-alt";
      case "agency_updated":
        return "bx bx-edit";

      // License
      case "license_added":
        return "bx-id-card";
      case "license_updated":
        return "bx bx-edit";
      case "license_deleted":
        return "bx bx-trash-alt";
      case "license_activated":
        return "bx-badge-check";
      case "license_deactivated":
        return "bx-block";
      case "license_expired":
        return "bx-time-five";
      case "license_renewed":
        return "bx-refresh";

      //Email
      case "email_sent":
        return "bx-envelope";
      case "email_received":
        return "bx-envelope";
      case "email_opened":
        return "bx-envelope";

      default:
        return "bx-right-arrow-circle";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <React.Fragment>
      <Card style={{ borderRadius: 12 }}>
        <CardBody>
          <CardTitle className="mb-4">Recent Activities</CardTitle>
          {loading && activities.length === 0 ? (
            <div className="text-center">
              <Spinner color="primary" />
              <p className="mt-2">Loading activities...</p>
            </div>
          ) : error ? (
            <div className="text-center text-danger">{error}</div>
          ) : (
            <>
              <ul className="verti-timeline list-unstyled">
                {activities.map((activity, index) => (
                  <li className="event-list" key={activity._id || index}>
                    <div className="event-timeline-dot">
                      <i
                        className={`bx ${getActivityIcon(
                          activity.type
                        )} font-size-18`}
                      />
                    </div>
                    <div className="d-flex">
                      <div className="flex-shrink-0 me-3">
                        <h5 className="font-size-14">
                          {formatDate(activity.createdAt)}
                          <i className="bx bx-right-arrow-alt font-size-16 text-primary align-middle ms-2" />
                        </h5>
                      </div>
                      <div className="flex-grow-1">
                        <div>{activity.description}</div>
                        <small className="text-muted">
                          By:{" "}
                          {activity.performedBy?.fullName ||
                            activity.performedBy?.name ||
                            ""}
                        </small>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              {activities.length >= PAGE_SIZE && (
                <div className="text-center mt-4 pt-3 pb-2">
                  <Link
                    className="btn btn-primary btn-sm pt-2 pb-2"
                    to="/activity"
                  >
                    View More <i className="mdi mdi-arrow-right ms-1" />
                  </Link>
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>
    </React.Fragment>
  );
};

export default ActivityComp;
