import React, { useEffect, useState } from "react";
import { Col, Container, Row, Card, CardBody, Badge } from "reactstrap";
import { Link } from "react-router-dom";
import withRouter from "../../components/Common/withRouter";

//Import Breadcrumb
import Breadcrumbs from "/src/components/Common/Breadcrumb";
import Spinners from "../../components/Common/Spinner";

// Import API service
import { getAllLicenses } from "../../services/licenseService";
import { ToastContainer, toast } from "react-toastify";
import moment from "moment";

const InvoicesList = () => {
  //meta title
  document.title = "License Invoices";

  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch licenses from API
  const fetchLicenses = async () => {
    try {
      setLoading(true);
      const response = await getAllLicenses();
      const allLicenses = response.data || [];

      // Filter only paid-like licenses for invoices (case-insensitive)
      const isPaidLike = (status) => {
        const s = String(status || "")
          .trim()
          .toLowerCase();
        return [
          "paid",
          "succeeded",
          "success",
          "succed",
          "succeed",
          "validated",
        ].includes(s);
      };

      const paidLicenses = allLicenses.filter((license) =>
        isPaidLike(license.status)
      );

      setLicenses(paidLicenses);
    } catch (error) {
      console.error("Error fetching licenses:", error);
      toast.error("Error loading licenses. Please try again.");
      setLicenses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLicenses();
  }, []);

  // Get status badge class
  const getStatusBadgeClass = (status) => {
    const s = String(status || "")
      .trim()
      .toLowerCase();
    if (
      [
        "paid",
        "succeeded",
        "success",
        "succed",
        "succeed",
        "validated",
      ].includes(s)
    ) {
      return "success";
    }
    switch (s) {
      case "pending":
        return "warning";
      case "expired":
        return "danger";
      case "cancelled":
      case "canceled":
        return "secondary";
      case "pending_verification":
        return "info";
      default:
        return "info";
    }
  };

  // Get type label
  const getTypeLabel = (type) => {
    switch (type) {
      case "basic":
        return "Basic";
      case "professional":
        return "Professional";
      case "enterprise":
        return "Enterprise";
      default:
        return type;
    }
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumbs */}
          <Breadcrumbs title="Invoices" breadcrumbItem="License Invoices" />

          {loading ? (
            <Spinners setLoading={setLoading} />
          ) : (
            <>
              <Row>
                {licenses.length === 0 ? (
                  <Col xs="12">
                    <Card>
                      <CardBody>
                        <div className="text-center">
                          <h4>No paid licenses found</h4>
                          <p className="text-muted">
                            No paid license invoices are available. Only
                            licenses with &apos;paid&apos; status are shown
                            here.
                          </p>
                        </div>
                      </CardBody>
                    </Card>
                  </Col>
                ) : (
                  licenses.map((license, key) => (
                    <Col lg={4} md={6} key={key}>
                      <Card className="invoice-card">
                        <CardBody>
                          <div className="d-flex justify-content-between align-items-start mb-3">
                            <div>
                              <h5 className="mb-1">License #{license.id}</h5>
                              <p className="text-muted mb-0">
                                {license.license_key || "N/A"}
                              </p>
                            </div>
                            <Badge
                              className={`badge-soft-${getStatusBadgeClass(
                                license.status
                              )}`}
                            >
                              {license.status}
                            </Badge>
                          </div>

                          <div className="mb-3">
                            <p className="mb-1">
                              <strong>Company:</strong>{" "}
                              {license.company_name ||
                                license.company_email ||
                                "N/A"}
                            </p>
                            <p className="mb-1">
                              <strong>Type:</strong>{" "}
                              {getTypeLabel(license.type)}
                            </p>
                            <p className="mb-1">
                              <strong>Price:</strong> $
                              {parseFloat(license.price || 0).toFixed(2)}
                            </p>
                            <p className="mb-1">
                              <strong>Start Date:</strong>{" "}
                              {license.start_date
                                ? moment(license.start_date).format(
                                    "MMM DD, YYYY"
                                  )
                                : "N/A"}
                            </p>
                            <p className="mb-1">
                              <strong>End Date:</strong>{" "}
                              {license.end_date
                                ? moment(license.end_date).format(
                                    "MMM DD, YYYY"
                                  )
                                : "N/A"}
                            </p>
                          </div>

                          <div className="d-flex justify-content-between align-items-center">
                            <Link
                              to={`/invoices-detail/${license.id}`}
                              className="btn btn-primary btn-sm"
                            >
                              View Invoice
                            </Link>
                            <small className="text-muted">
                              {license.created_at
                                ? moment(license.created_at).format(
                                    "MMM DD, YYYY"
                                  )
                                : "N/A"}
                            </small>
                          </div>
                        </CardBody>
                      </Card>
                    </Col>
                  ))
                )}
              </Row>

              {licenses.length > 0 && (
                <Row>
                  <Col xs="12">
                    <div className="text-center my-3">
                      <Link
                        to="#"
                        className="text-success"
                        onClick={fetchLicenses}
                      >
                        <i className="bx bx-loader bx-spin font-size-18 align-middle me-2" />
                        Refresh
                      </Link>
                    </div>
                  </Col>
                </Row>
              )}
            </>
          )}
        </Container>
      </div>
      <ToastContainer />
    </React.Fragment>
  );
};

export default withRouter(InvoicesList);
