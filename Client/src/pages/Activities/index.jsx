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

const FILTER_OPTIONS = [
  { label: "All", value: "" },
  { label: "Licence", value: "license" },
  { label: "Company Manager", value: "company_manager" },
  { label: "Company", value: "company" },
  { label: "Finance Manager", value: "finance_manager" },
  { label: "Licence Request", value: "licence_request" },
  { label: "Payment", value: "payment" },
];

const Activities = () => {
  // const { id } = useParams(); // If you want activities for a specific user
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const PAGE_SIZE = 7;
  const [hasMore, setHasMore] = useState(true);
  const [skip, setSkip] = useState(0);
  const [filter, setFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("newest"); // "newest" or "oldest"

  // Get user role from localStorage since Redux state is not available
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const userFromStorage = localStorage.getItem("user");
    if (userFromStorage) {
      try {
        const parsedUser = JSON.parse(userFromStorage);
        setUserRole(parsedUser.role);
        console.log("Current user from localStorage:", parsedUser);
        console.log("User role from localStorage:", parsedUser.role);
      } catch (error) {
        console.error("Error parsing user from localStorage:", error);
      }
    }
  }, []);

  useEffect(() => {
    fetchActivities(1, true);
  }, []);

  const fetchActivities = async (page = 1, initial = false) => {
    try {
      setLoading(true);
      let data;

      console.log("Fetching activities with params:", {
        page,
        PAGE_SIZE,
        filter,
        userRole,
      });

      // For now, use getAllActivities for all users since getActivities endpoint doesn't exist
      const response = await activityService.getAllActivities(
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
        data = response.activities || [];
        setHasMore(response.pagination?.hasNextPage || false);
      }

      console.log("Activities data:", data);
      console.log("Activities count:", data.length);
      console.log("First activity performedBy:", data[0]?.performedBy);

      if (initial) {
        setActivities(data);
      } else {
        setActivities((prev) => [...prev, ...data]);
      }
      setSkip(page + 1);
    } catch (err) {
      console.log("Activities not available, showing empty state");
      // Don't set error, just show empty state
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  document.title = "Activities | Abshore";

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

  // Handle filter change
  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setActivities([]);
    setSkip(1);
    fetchActivities(1, true);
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

  if (loading) return <Spinner color="primary" className="m-5" />;
  if (error) {
    return (
      <React.Fragment>
        <div className="page-content">
          <Container fluid>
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
                        Activities will appear here once users start using the
                        system.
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
          <Row>
            <Col lg={12}>
              <Card>
                <CardBody>
                  <div className="mb-4">
                    <h4 className="mb-3">Recent Activities</h4>
                    {userRole && (
                      <div className="mb-2">
                        <small className="text-muted">
                          Logged in as:{" "}
                          <span className="badge bg-primary">{userRole}</span>
                        </small>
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
                    <div>No activities found for this filter.</div>
                  ) : (
                    <ul className="verti-timeline list-unstyled">
                      {sortedActivities.map((activity, idx) => (
                        <li className="event-list" key={activity._id || idx}>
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
                                {activity.performedBy?.email ||
                                  activity.createdBy?.email ||
                                  (activity.description.includes("by ")
                                    ? activity.description.split("by ").pop()
                                    : "System")}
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
                        onClick={() => fetchActivities(skip, false)}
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

export default Activities;
