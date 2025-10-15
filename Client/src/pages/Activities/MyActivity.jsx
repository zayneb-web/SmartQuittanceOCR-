import React, { useEffect, useState } from "react";
import {
  Card,
  CardBody,
  Col,
  Container,
  Row,
  Spinner,
  Button,
  ButtonGroup,
} from "reactstrap";
import { activityService } from "../../services/activityService";
import Breadcrumbs from "../../components/Common/Breadcrumb";

const FILTER_OPTIONS = [
  { label: "All", value: "" },
  { label: "Licence", value: "license" },
  { label: "Company Manager", value: "company_manager" },
  { label: "Company", value: "company" },
  { label: "Finance Manager", value: "finance_manager" },
  { label: "Licence Request", value: "licence_request" },
  { label: "Payment", value: "payment" },
  { label: "Quittance", value: "quittance" },
];

const MyActivity = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const PAGE_SIZE = 10;
  const [hasMore, setHasMore] = useState(true);
  const [skip, setSkip] = useState(0);
  const [filter, setFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("newest"); // "newest" or "oldest"
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);

  // Get user info from localStorage
  useEffect(() => {
    const userFromStorage = localStorage.getItem("authUser");
    if (userFromStorage) {
      try {
        const parsedUser = JSON.parse(userFromStorage);
        setUser(parsedUser);
        setUserRole(parsedUser.role);
        console.log("Current user from localStorage:", parsedUser);
        console.log("User role from localStorage:", parsedUser.role);
      } catch (error) {
        console.error("Error parsing user from localStorage:", error);
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchMyActivities(1, true);
    }
  }, [user]);

  const fetchMyActivities = async (page = 1, initial = false) => {
    if (!user) return;

    try {
      setLoading(true);
      let data;

      console.log("Fetching my activities with params:", {
        page,
        PAGE_SIZE,
        filter,
        userId: user._id,
        userRole,
      });

      // Fetch activities for the specific user
      const response = await activityService.getUserActivities(
        user._id,
        page,
        PAGE_SIZE,
        filter
      );

      console.log("API Response:", response);
      console.log("API Response type:", typeof response);
      console.log("API Response keys:", Object.keys(response));

      // Check if response is directly an array or has activities property
      if (Array.isArray(response)) {
        data = response;
        setHasMore(response.length === PAGE_SIZE);
      } else {
        data = response.activities || response.data || [];
        setHasMore(response.pagination?.hasNextPage || false);
      }

      console.log("My activities data:", data);
      console.log("My activities count:", data.length);

      if (initial) {
        setActivities(data);
      } else {
        setActivities((prev) => [...prev, ...data]);
      }
      setSkip(page + 1);
    } catch (err) {
      console.log("My activities not available, showing empty state");
      // Don't set error, just show empty state
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  document.title = "My Activity | Abshore";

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

      // Quittance
      case "quittance_uploaded":
        return "bx-upload";
      case "quittance_processed":
        return "bx-check-circle";
      case "quittance_failed":
        return "bx-error-circle";

      default:
        return "bx-right-arrow-circle";
    }
  };

  const getActivityColor = (type) => {
    if (
      type.includes("added") ||
      type.includes("activated") ||
      type.includes("processed")
    ) {
      return "success";
    } else if (type.includes("deleted") || type.includes("failed")) {
      return "danger";
    } else if (type.includes("updated") || type.includes("renewed")) {
      return "primary";
    } else if (type.includes("expired") || type.includes("deactivated")) {
      return "warning";
    }
    return "info";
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

  // Handle filter change
  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setActivities([]);
    setSkip(1);
    fetchMyActivities(1, true);
  };

  const filteredActivities = activities.filter((activity) => {
    if (!filter) return true;
    return activity.type && activity.type.startsWith(filter);
  });

  // Sort activities by date
  const sortedActivities = [...filteredActivities].sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
  });

  if (loading && activities.length === 0)
    return <Spinner color="primary" className="m-5" />;
  if (error) {
    return (
      <React.Fragment>
        <div className="page-content">
          <Container fluid>
            <Breadcrumbs title="Activity" breadcrumbItem="My Activity" />
            <Row>
              <Col lg={12}>
                <Card>
                  <CardBody>
                    <div className="text-center py-5">
                      <div className="mb-3">
                        <i className="bx bx-activity font-size-48 text-muted"></i>
                      </div>
                      <h5 className="text-muted mb-2">No activities yet!</h5>
                      <p className="text-muted mb-0">
                        Your activities will appear here once you start using
                        the system.
                      </p>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </Container>
        </div>
      </React.Fragment>
    );
  }

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs title="Activity" breadcrumbItem="My Activity" />

          <Row>
            <Col lg={12}>
              <Card>
                <CardBody>
                  <div className="mb-4">
                    <div className="d-flex align-items-center mb-3">
                      <div className="avatar-sm me-3">
                        <div className="avatar-title bg-primary rounded-circle">
                          <i className="bx bx-user font-size-18"></i>
                        </div>
                      </div>
                      <div>
                        <h4 className="mb-1">My Activity</h4>
                        <p className="text-muted mb-0">
                          Track your recent activities and actions
                        </p>
                      </div>
                    </div>

                    {user && (
                      <div className="mb-3">
                        <div className="d-flex align-items-center">
                          <div className="me-3">
                            <small className="text-muted">Logged in as:</small>
                            <div>
                              <span className="badge bg-primary me-2">
                                {userRole}
                              </span>
                              <span className="text-muted">{user.email}</span>
                            </div>
                          </div>
                          {user.company && (
                            <div>
                              <small className="text-muted">Company:</small>
                              <div>
                                <span className="badge bg-info">
                                  {user.company.nom || user.company}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="d-flex justify-content-between align-items-end">
                      <div style={{ maxWidth: 200 }}>
                        <label
                          htmlFor="activity-filter"
                          className="form-label mb-1 pt-2 pb-2"
                        >
                          Filter:
                        </label>
                        <select
                          id="activity-filter"
                          className="form-select form-select-md"
                          value={filter}
                          onChange={(e) => handleFilterChange(e.target.value)}
                        >
                          {FILTER_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <ButtonGroup size="md">
                          <Button
                            color={
                              sortOrder === "newest"
                                ? "primary"
                                : "outline-primary"
                            }
                            onClick={() => setSortOrder("newest")}
                          >
                            <i className="bx bx-sort-down me-1"></i>
                            Newest
                          </Button>
                          <Button
                            color={
                              sortOrder === "oldest"
                                ? "primary"
                                : "outline-primary"
                            }
                            onClick={() => setSortOrder("oldest")}
                          >
                            <i className="bx bx-sort-up me-1"></i>
                            Oldest
                          </Button>
                        </ButtonGroup>
                      </div>
                    </div>
                  </div>

                  {sortedActivities.length === 0 ? (
                    <div className="text-center py-5">
                      <div className="mb-3">
                        <i className="bx bx-activity font-size-48 text-muted"></i>
                      </div>
                      <h5 className="text-muted mb-2">No activities found</h5>
                      <p className="text-muted mb-0">
                        {filter
                          ? `No activities found for "${filter}" filter.`
                          : "You haven't performed any activities yet."}
                      </p>
                    </div>
                  ) : (
                    <ul className="verti-timeline list-unstyled">
                      {sortedActivities.map((activity, idx) => (
                        <li className="event-list" key={activity._id || idx}>
                          <div
                            className={`event-timeline-dot bg-${getActivityColor(
                              activity.type
                            )}`}
                          >
                            <i
                              className={`bx ${getActivityIcon(
                                activity.type
                              )} font-size-18 text-white`}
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
                              <div className="mb-1">{activity.description}</div>
                              <small className="text-muted">
                                Activity Type:{" "}
                                <span className="badge bg-light text-dark">
                                  {activity.type || "Unknown"}
                                </span>
                              </small>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {hasMore && (
                    <div className="text-center mt-4">
                      <button
                        className="btn btn-primary btn-md"
                        onClick={() => fetchMyActivities(skip, false)}
                        disabled={loading}
                      >
                        {loading ? "Loading..." : "View More"}{" "}
                        <i className="mdi mdi-arrow-right ms-1" />
                      </button>
                    </div>
                  )}
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default MyActivity;
