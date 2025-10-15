import React from "react";

import { Card, CardBody, Col, Button } from "reactstrap";
import PropTypes from "prop-types";

const AboutUs = ({
  profile,
  // activities,
  // activitiesLoading,
  // activitiesError,
  // activitiesPagination,
  // onPageChange,
  // onTypeFilterChange,
  // activityTypeFilter,
  // onRefreshActivities,
}) => {
  // Function to get color for activity type
  // const getActivityTypeColor = (type) => {
  //   switch (type?.toLowerCase()) {
  //     case "login":
  //       return "success";
  //     case "logout":
  //       return "secondary";
  //     case "create":
  //       return "primary";
  //     case "update":
  //       return "warning";
  //     case "delete":
  //       return "danger";
  //     case "view":
  //       return "info";
  //     default:
  //       return "light";
  //   }
  // };

  return (
    <React.Fragment>
      <Col lg={8}>
        <Card>
          <CardBody>
            <h5 className="mb-3">About Me</h5>
            <p className="text-muted">
              {profile.about || "No description available"}
            </p>

            {/* <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Activities</h5>
              <div className="d-flex gap-2">
                <select
                  className="form-select form-select-sm"
                  value={activityTypeFilter}
                  onChange={(e) => onTypeFilterChange(e.target.value)}
                  style={{ width: "auto" }}
                >
                  <option value="">All Types</option>
                  <option value="login">Login</option>
                  <option value="logout">Logout</option>
                  <option value="create">Create</option>
                  <option value="update">Update</option>
                  <option value="delete">Delete</option>
                  <option value="view">View</option>
                </select>
                <Button
                  color="outline-primary"
                  size="sm"
                  onClick={onRefreshActivities}
                  disabled={activitiesLoading}
                >
                  <i className="bx bx-refresh me-1"></i>
                  {activitiesLoading ? "Refreshing..." : "Refresh"}
                </Button>
              </div>
            </div>

            {activitiesLoading ? (
              <div className="text-center py-4">
                <div className="spinner-border" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : activitiesError ? (
              <div className="text-center text-muted py-4">
                <i className="bx bx-activity font-size-48"></i>
                <p className="mt-2">No activities yet!</p>
              </div>
            ) : activities && activities.length > 0 ? (
              <>
                <ul className="verti-timeline list-unstyled">
                  {activities.map((activity, index) => (
                    <li key={activity._id || index} className="event-list">
                      <div className="event-timeline-dot">
                        <i className="bx bx-right-arrow-circle"></i>
                      </div>
                      <div className="d-flex">
                        <div className="flex-grow-1">
                          <div>
                            <div className="d-flex justify-content-between align-items-start">
                              <h6 className="font-size-14 mb-1">
                                {activity.description}
                              </h6>
                              <span
                                className={`badge bg-${getActivityTypeColor(
                                  activity.type
                                )}`}
                              >
                                {activity.type}
                              </span>
                            </div>
                            <p className="text-muted">
                              {new Date(
                                activity.createdAt
                              ).toLocaleDateString()}
                            </p>
                            <p className="text-muted mb-0">
                              {activity.details || "No additional details"}
                            </p>
                            <small className="text-muted">
                              Performed by:{" "}
                              {activity.performedBy?.fullName || "Unknown User"}
                            </small>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Pagination Controls */}
                {/* {activitiesPagination &&
                  activitiesPagination.totalPages > 1 && (
                    <div className="d-flex justify-content-between align-items-center mt-3">
                      <div className="text-muted">
                        Showing{" "}
                        {(activitiesPagination.currentPage - 1) *
                          activitiesPagination.limit +
                          1}{" "}
                        to{" "}
                        {Math.min(
                          activitiesPagination.currentPage *
                            activitiesPagination.limit,
                          activitiesPagination.totalActivities
                        )}{" "}
                        of {activitiesPagination.totalActivities} activities
                      </div>
                      <nav>
                        <ul className="pagination pagination-sm mb-0">
                          <li
                            className={`page-item ${
                              !activitiesPagination.hasPrevPage
                                ? "disabled"
                                : ""
                            }`}
                          >
                            <button
                              className="page-link"
                              onClick={() =>
                                onPageChange(
                                  activitiesPagination.currentPage - 1
                                )
                              }
                              disabled={!activitiesPagination.hasPrevPage}
                            >
                              Previous
                            </button>
                          </li>
                          {Array.from(
                            { length: activitiesPagination.totalPages },
                            (_, i) => i + 1
                          ).map((page) => (
                            <li
                              key={page}
                              className={`page-item ${
                                page === activitiesPagination.currentPage
                                  ? "active"
                                  : ""
                              }`}
                            >
                              <button
                                className="page-link"
                                onClick={() => onPageChange(page)}
                              >
                                {page}
                              </button>
                            </li>
                          ))}
                          <li
                            className={`page-item ${
                              !activitiesPagination.hasNextPage
                                ? "disabled"
                                : ""
                            }`}
                          >
                            <button
                              className="page-link"
                              onClick={() =>
                                onPageChange(
                                  activitiesPagination.currentPage + 1
                                )
                              }
                              disabled={!activitiesPagination.hasNextPage}
                            >
                              Next
                            </button>
                          </li>
                        </ul>
                      </nav>
                    </div>
                  )}
              </>
            ) : (
              <div className="text-center text-muted py-4">
                <i className="bx bx-activity font-size-48"></i>
                <p className="mt-2">No activities found for this user.</p>
              </div>
            )} */}
          </CardBody>
        </Card>
      </Col>
    </React.Fragment>
  );
};

AboutUs.propTypes = {
  profile: PropTypes.shape({
    about: PropTypes.string,
    activities: PropTypes.arrayOf(
      PropTypes.shape({
        title: PropTypes.string,
        period: PropTypes.string,
        description: PropTypes.string,
      })
    ),
    companies: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string,
        logo: PropTypes.string,
        description: PropTypes.string,
        status: PropTypes.string,
        date: PropTypes.string,
        comments: PropTypes.string,
        members: PropTypes.arrayOf(
          PropTypes.shape({
            avatar: PropTypes.string,
          })
        ),
      })
    ),
    socialMedia: PropTypes.arrayOf(
      PropTypes.shape({
        url: PropTypes.string,
        icon: PropTypes.string,
      })
    ),
  }),
  activities: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string,
      type: PropTypes.string,
      description: PropTypes.string,
      details: PropTypes.string,
      createdAt: PropTypes.string,
      performedBy: PropTypes.shape({
        _id: PropTypes.string,
        fullName: PropTypes.string,
      }),
    })
  ),
  activitiesLoading: PropTypes.bool,
  activitiesError: PropTypes.string,
  activitiesPagination: PropTypes.shape({
    currentPage: PropTypes.number,
    limit: PropTypes.number,
    totalPages: PropTypes.number,
    totalActivities: PropTypes.number,
    hasPrevPage: PropTypes.bool,
    hasNextPage: PropTypes.bool,
  }),
  onPageChange: PropTypes.func,
  onTypeFilterChange: PropTypes.func,
  activityTypeFilter: PropTypes.string,
  onRefreshActivities: PropTypes.func,
};

AboutUs.defaultProps = {
  profile: {},
  activities: [],
  activitiesLoading: false,
  activitiesError: null,
  activitiesPagination: null,
  onPageChange: () => {},
  onTypeFilterChange: () => {},
  activityTypeFilter: "",
  onRefreshActivities: () => {},
};

export default AboutUs;
