import React, { useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import {
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  Row,
  Col,
  Button,
} from "reactstrap";
import SimpleBar from "simplebar-react";

//i18n
import { withTranslation } from "react-i18next";

// Import notification context
import { useNotifications } from "../../../contexts/NotificationContext";
import moment from "moment";

const NotificationDropdown = (props) => {
  // Declare a new state variable, which we'll call "menu"
  const [menu, setMenu] = useState(false);
  const { notifications, clearNotification } = useNotifications();

  const handleDeleteNotification = (e, notificationId) => {
    e.preventDefault();
    e.stopPropagation();
    clearNotification(notificationId);
  };

  const handleViewAllClick = () => {
    setMenu(false);
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "Unknown time";
    return moment(timestamp).fromNow();
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "success":
        return "bx bx-badge-check";
      case "error":
        return "bx bx-error-circle";
      case "warning":
        return "bx bx-alert";
      case "info":
      default:
        return "bx bx-info-circle";
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case "success":
        return "bg-success";
      case "error":
        return "bg-danger";
      case "warning":
        return "bg-warning";
      case "info":
      default:
        return "bg-primary";
    }
  };

  return (
    <React.Fragment>
      <Dropdown
        isOpen={menu}
        toggle={() => setMenu(!menu)}
        className="dropdown d-inline-block"
        tag="li"
      >
        <DropdownToggle
          className="btn header-item noti-icon position-relative"
          tag="button"
          id="page-header-notifications-dropdown"
        >
          <i className="bx bx-bell bx-tada" />
          <span
            className="badge bg-danger rounded-pill"
            data-notification-count
          >
            {notifications.length}
          </span>
        </DropdownToggle>

        <DropdownMenu
          className="dropdown-menu dropdown-menu-lg p-0 dropdown-menu-end"
          style={{
            marginTop: "-10px",
            marginLeft: "-10px",
          }}
        >
          <div className="p-3">
            <Row className="align-items-center">
              <Col>
                <h6 className="m-0"> {props.t("Notifications")} </h6>
              </Col>
              <div className="col-auto">
                <Link
                  to="/notifications"
                  className="small"
                  onClick={handleViewAllClick}
                >
                  {" "}
                  View All
                </Link>
              </div>
            </Row>
          </div>

          <SimpleBar style={{ height: "230px" }}>
            {notifications.length === 0 ? (
              <div className="text-center p-3">
                <div className="mb-2">
                  <i className="bx bx-bell font-size-32 text-muted"></i>
                </div>
                <h6 className="text-muted mb-1">No notifications</h6>
                <p className="text-muted small mb-0">
                  You&apos;re all caught up!
                </p>
              </div>
            ) : (
              notifications.slice(0, 5).map((notification, index) => (
                <div
                  key={notification.id || index}
                  className="notification-item position-relative"
                >
                  <Link to="" className="text-reset">
                    <div className="d-flex p-3 border-bottom">
                      <div className="avatar-xs me-3">
                        <span
                          className={`avatar-title ${getNotificationColor(
                            notification.type
                          )} rounded-circle font-size-16`}
                        >
                          <i
                            className={getNotificationIcon(notification.type)}
                          />
                        </span>
                      </div>
                      <div className="flex-grow-1">
                        <h6 className="mt-0 mb-1">
                          {notification.title || "Notification"}
                        </h6>
                        <div className="font-size-12 text-muted">
                          <p className="mb-1">
                            {notification.message || "No message"}
                          </p>
                          <p className="mb-0">
                            <i className="mdi mdi-clock-outline" />{" "}
                            {formatTimestamp(notification.timestamp)}{" "}
                          </p>
                        </div>
                      </div>
                      <Button
                        color="link"
                        size="sm"
                        className="text-danger p-0 ms-2 opacity-0"
                        style={{
                          transition: "opacity 0.3s ease",
                          minWidth: "auto",
                          position: "absolute",
                          top: "8px",
                          right: "8px",
                        }}
                        onClick={(e) =>
                          handleDeleteNotification(e, notification.id)
                        }
                        onMouseEnter={(e) => {
                          e.currentTarget.style.opacity = "1";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.opacity = "0";
                        }}
                      >
                        <i className="mdi mdi-close fs-6"></i>
                      </Button>
                    </div>
                  </Link>
                </div>
              ))
            )}
          </SimpleBar>

          {notifications.length > 0 && (
            <div className="p-2 border-top d-grid">
              <Link
                className="btn btn-sm btn-link font-size-14 btn-block text-center"
                to="/notifications"
                onClick={handleViewAllClick}
              >
                <i className="mdi mdi-arrow-right-circle me-1"></i>{" "}
                {props.t("View all")}{" "}
              </Link>
            </div>
          )}
        </DropdownMenu>
      </Dropdown>
    </React.Fragment>
  );
};

export default withTranslation()(NotificationDropdown);

NotificationDropdown.propTypes = {
  t: PropTypes.any,
};
