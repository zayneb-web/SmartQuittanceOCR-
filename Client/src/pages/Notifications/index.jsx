import React, { useState } from "react";
import {
  Card,
  CardBody,
  Col,
  Container,
  Row,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "reactstrap";
import { useNotifications } from "../../contexts/NotificationContext";
import moment from "moment";
import { emitNotificationToRoles } from "../../services/notificationService";
import { getUserRole } from "../../utils/permissions";

// Import Breadcrumb
import Breadcrumbs from "../../components/Common/Breadcrumb";

const Notifications = () => {
  //meta title
  document.title = "Notifications | Abshore";

  const { notifications, clearNotification, clearAllNotifications } =
    useNotifications();
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [clearAllModal, setClearAllModal] = useState(false);

  const handleDeleteClick = (notification) => {
    setSelectedNotification(notification);
    setDeleteModal(true);
  };

  const handleDeleteConfirm = () => {
    if (selectedNotification) {
      clearNotification(selectedNotification.id);
      setDeleteModal(false);
      setSelectedNotification(null);
    }
  };

  const handleClearAllClick = () => {
    setClearAllModal(true);
  };

  const handleClearAllConfirm = () => {
    clearAllNotifications();
    setClearAllModal(false);
  };

  const handleTestNotification = () => {
    const userRole = getUserRole();
    if (["SUPER_ADMIN_ABSHORE", "ADMIN_ABSHORE"].includes(userRole)) {
      emitNotificationToRoles(
        {
          type: "info",
          title: "Test Notification",
          message: "This is a test notification for super admin users",
        },
        ["SUPER_ADMIN_ABSHORE", "ADMIN_ABSHORE"]
      );
    }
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

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "Unknown time";
    return moment(timestamp).fromNow();
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Breadcrumb */}
          <Breadcrumbs
            title="Notifications"
            breadcrumbItem="All Notifications"
          />

          <Row>
            <Col lg={12}>
              <Card className="shadow-sm border-0">
                <CardBody className="p-4">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div className="d-flex align-items-center">
                      <div className="me-3">
                        <div
                          className="avatar-lg rounded-circle d-flex align-items-center justify-content-center"
                          style={{
                            width: "40px",
                            height: "40px",
                            background:
                              "linear-gradient(135deg, #007bff 0%, #ff6b35 100%)",
                            color: "white",
                          }}
                        >
                          <i className="mdi mdi-bell fs-3"></i>
                        </div>
                      </div>
                      <div>
                        <h4
                          className="mb-1 fw-bold"
                          style={{ color: "#495057" }}
                        >
                          Notifications
                        </h4>
                        <p className="text-muted mb-0">
                          {notifications.length} notification
                          {notifications.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    {notifications.length > 0 && (
                      <Button
                        color="danger"
                        outline
                        onClick={handleClearAllClick}
                        className="px-3"
                        style={{ borderRadius: "15px" }}
                      >
                        <i className="mdi mdi-delete me-2"></i>
                        Clear All
                      </Button>
                    )}
                  </div>

                  {/* Test Notification Button for Super Admin */}
                  {["SUPER_ADMIN_ABSHORE", "ADMIN_ABSHORE"].includes(
                    getUserRole()
                  ) && (
                    <div className="text-center mb-3">
                      <Button
                        color="info"
                        outline
                        onClick={handleTestNotification}
                        className="px-3"
                        style={{ borderRadius: "15px" }}
                      >
                        <i className="bx bx-bell me-2"></i>
                        Test Notification
                      </Button>
                    </div>
                  )}

                  {notifications.length === 0 ? (
                    <div className="text-center py-4">
                      <div className="mb-3">
                        <i className="mdi mdi-bell-off font-size-48 text-muted"></i>
                      </div>
                      <h5 className="text-muted mb-2">No notifications yet</h5>
                      <p className="text-muted mb-0">
                        You&apos;ll see notifications here when they arrive.
                      </p>
                    </div>
                  ) : (
                    <div className="notification-list">
                      {notifications.map((notification, index) => (
                        <div
                          key={notification.id || index}
                          className="notification-item position-relative"
                          style={{
                            transition: "all 0.3s ease",
                            background: "white",
                            borderColor: "#e9ecef !important",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform =
                              "translateY(-1px)";
                            e.currentTarget.style.boxShadow =
                              "0 4px 15px rgba(0,0,0,0.1)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.boxShadow = "none";
                          }}
                        >
                          <div className="d-flex p-3 border-bottom">
                            <div className="avatar-xs me-3">
                              <span
                                className={`avatar-title ${getNotificationColor(
                                  notification.type
                                )} rounded-circle font-size-16`}
                              >
                                <i
                                  className={getNotificationIcon(
                                    notification.type
                                  )}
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
                              className="text-danger p-0 ms-2"
                              onClick={() => handleDeleteClick(notification)}
                              style={{ minWidth: "auto" }}
                            >
                              <i className="mdi mdi-close fs-6"></i>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Delete Single Notification Modal */}
      <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered>
        <ModalHeader toggle={() => setDeleteModal(false)} className="border-0">
          <div className="d-flex align-items-center">
            <i className="mdi mdi-delete text-danger me-2"></i>
            Delete Notification
          </div>
        </ModalHeader>
        <ModalBody>
          <p>Are you sure you want to delete this notification?</p>
          <div className="alert alert-light">
            <strong>{selectedNotification?.title}</strong>
          </div>
        </ModalBody>
        <ModalFooter className="border-0">
          <Button color="secondary" onClick={() => setDeleteModal(false)}>
            Cancel
          </Button>
          <Button color="danger" onClick={handleDeleteConfirm}>
            <i className="mdi mdi-delete me-1"></i>
            Delete
          </Button>
        </ModalFooter>
      </Modal>

      {/* Clear All Notifications Modal */}
      <Modal
        isOpen={clearAllModal}
        toggle={() => setClearAllModal(false)}
        centered
      >
        <ModalHeader
          toggle={() => setClearAllModal(false)}
          className="border-0"
        >
          <div className="d-flex align-items-center">
            <i className="mdi mdi-delete-sweep text-danger me-2"></i>
            Clear All Notifications
          </div>
        </ModalHeader>
        <ModalBody>
          <p>
            Are you sure you want to delete all notifications? This action
            cannot be undone.
          </p>
        </ModalBody>
        <ModalFooter className="border-0">
          <Button color="secondary" onClick={() => setClearAllModal(false)}>
            Cancel
          </Button>
          <Button color="danger" onClick={handleClearAllConfirm}>
            <i className="mdi mdi-delete-sweep me-1"></i>
            Clear All
          </Button>
        </ModalFooter>
      </Modal>
    </React.Fragment>
  );
};

export default Notifications;
