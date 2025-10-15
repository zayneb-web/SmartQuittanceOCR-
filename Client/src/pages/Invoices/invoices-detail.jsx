import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import withRouter from "../../components/Common/withRouter";
import { Card, CardBody, Col, Container, Row, Table } from "reactstrap";
import { map } from "lodash";
import Breadcrumbs from "../../components/Common/Breadcrumb";
import abshoreLogo from "../../assets/images/abshore.png";
import {
  getLicenseById,
  getLicencePayments,
} from "../../services/licenseService";
import { ToastContainer, toast } from "react-toastify";
import moment from "moment";
import Spinners from "../../components/Common/Spinner";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// Import print styles
import "../../assets/scss/_print-styles.scss";

const InvoiceDetail = (props) => {
  document.title = "License Invoice Detail";

  const [licenseDetail, setLicenseDetail] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const params = props.router.params;

  const fetchLicenseData = async () => {
    const licenseId = params?.id || 1;

    try {
      setLoading(true);

      console.log("Fetching license with ID:", licenseId);

      const licenseResponse = await getLicenseById(licenseId);
      const licenseData = licenseResponse.data;
      console.log("License data:", licenseData);
      if (!licenseData || !licenseData.id) {
        console.log("License not found for ID:", licenseId);
        toast.error(`License #${licenseId} not found.`);
        setLicenseDetail(null);
        setPayments([]);
        return;
      }

      console.log("License status:", licenseData.status);

      let paymentsData = [];
      try {
        const paymentsResponse = await getLicencePayments(licenseId);
        console.log("Payments response:", paymentsResponse);

        if (paymentsResponse.data) {
          if (Array.isArray(paymentsResponse.data)) {
            paymentsData = paymentsResponse.data;
          } else if (
            paymentsResponse.data.data &&
            Array.isArray(paymentsResponse.data.data)
          ) {
            paymentsData = paymentsResponse.data.data;
          } else if (
            paymentsResponse.data.payments &&
            Array.isArray(paymentsResponse.data.payments)
          ) {
            paymentsData = paymentsResponse.data.payments;
          } else {
            console.log("Payments data structure:", paymentsResponse.data);
            paymentsData = [];
          }
        }

        console.log("Processed payments data:", paymentsData);
        console.log("First payment details:", paymentsData[0]);
        console.log("License payment fields:", {
          payment_method: licenseData.payment_method,
          paymentMethod: licenseData.paymentMethod,
          payment_date: licenseData.payment_date,
          createdAt: licenseData.createdAt,
        });
      } catch (paymentError) {
        console.warn(
          "Could not fetch payments, using empty array:",
          paymentError
        );
        paymentsData = [];
      }

      const hasPaidPayment =
        Array.isArray(paymentsData) &&
        paymentsData.some(
          (p) => p.status === "paid" || p.status === "succeeded"
        );

      if (licenseData.status !== "paid" && !hasPaidPayment) {
        console.log(
          "License not paid, status is:",
          licenseData.status,
          "and no paid payment found."
        );
        toast.error("Invoice is only available for paid licenses.");
        setLicenseDetail(null);
        setPayments([]);
        return;
      }

      console.log("License is paid, proceeding with invoice...");

      setLicenseDetail(licenseData);
      setPayments(paymentsData);
    } catch (error) {
      console.error("Error fetching license data:", error);
      console.error("Error details:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });

      if (error.response?.status === 404) {
        toast.error("License not found. Please check the license ID.");
      } else if (error.response?.status === 401) {
        toast.error("Unauthorized. Please check your authentication.");
      } else if (error.response?.status === 500) {
        toast.error("Server error. Please try again later.");
      } else {
        toast.error("Error loading license details. Please try again.");
      }

      setLicenseDetail(null);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLicenseData();
  }, [params?.id]);

  const printInvoice = () => {
    window.print();
  };

  const downloadInvoice = () => {
    const input = document.getElementById("invoice-pdf-content");
    if (!input) {
      alert("Invoice content not found!");
      return;
    }

    html2canvas(input, { scale: 2, useCORS: true })
      .then((canvas) => {
        const imgData = canvas.toDataURL("image/jpeg", 1.0);
        const pdf = new jsPDF("p", "mm", "a4");
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const imgProps = { width: canvas.width, height: canvas.height };
        if (!imgProps.width || !imgProps.height) {
          alert("Failed to capture invoice content. Please try again.");
          return;
        }
        const pdfWidth = pageWidth;
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        let position = 0;
        let remainingHeight = pdfHeight;

        pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, pdfHeight);

        while (remainingHeight > pageHeight) {
          position = position - pageHeight;
          pdf.addPage();
          pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, pdfHeight);
          remainingHeight -= pageHeight;
        }

        pdf.save(`invoice-${licenseDetail?.id || "download"}.pdf`);
      })
      .catch((err) => {
        alert("Error generating PDF: " + err.message);
        console.error(err);
      });
  };

  const calculateTotals = () => {
    const paymentsArray = Array.isArray(payments) ? payments : [];

    if (!paymentsArray || paymentsArray.length === 0) {
      const subTotal = parseFloat(licenseDetail?.price || 0);
      const tva = subTotal * 0.2; // 20% TVA
      const total = subTotal + tva;

      return {
        subTotal: subTotal.toFixed(2),
        tva: tva.toFixed(2),
        total: total.toFixed(2),
      };
    }

    const subTotal = paymentsArray.reduce(
      (sum, payment) => sum + parseFloat(payment.amount || 0),
      0
    );
    const tva = subTotal * 0.2; // 20% TVA
    const total = subTotal + tva;

    return {
      subTotal: subTotal.toFixed(2),
      tva: tva.toFixed(2),
      total: total.toFixed(2),
    };
  };

  const totals = calculateTotals();

  if (loading) {
    return (
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs title="Invoices" breadcrumbItem="Invoice Detail" />
          <Spinners setLoading={setLoading} />
        </Container>
      </div>
    );
  }

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumbs */}
          <Breadcrumbs
            title="Invoices"
            breadcrumbItem="License Invoice Detail"
          />
          {licenseDetail && (
            <Row>
              <Col lg={12}>
                <Card>
                  <CardBody>
                    <div
                      id="invoice-pdf-content"
                      style={{
                        padding: "40px",
                        margin: "20px",
                        marginTop: "30px",
                        marginBottom: "30px",
                        marginLeft: "25px",
                        marginRight: "25px",
                        backgroundColor: "white",
                        fontFamily: "Arial, sans-serif",
                        fontSize: "12px",
                        lineHeight: "1.4",
                      }}
                    >
                      <div className="invoice-title">
                        <h4 className="float-end font-size-16">
                          License # {licenseDetail.id}
                        </h4>
                        <div className="auth-logo mb-4">
                          <img
                            src={abshoreLogo}
                            alt="Abshore Logo"
                            height="40"
                          />
                        </div>
                      </div>
                      <hr />
                      <Row>
                        <Col sm={6}>
                          <address>
                            <strong>Billed To:</strong>
                            <br />
                            {licenseDetail.company_email}
                            <br />
                            {licenseDetail.company_name || "Company Name"}
                            <br />
                            {licenseDetail.company_address || "Company Address"}
                          </address>
                        </Col>
                        <Col sm={6} className="text-sm-end">
                          <address>
                            <strong>License Details:</strong>
                            <br />
                            Type: {licenseDetail.type || "N/A"}
                            <br />
                            Status: {licenseDetail.status || "N/A"}
                            <br />
                            License Key: {licenseDetail.license_key || "N/A"}
                          </address>
                        </Col>
                      </Row>
                      <Row>
                        <Col sm={6} className="mt-3">
                          <address>
                            <strong>Payment Method:</strong>
                            <br />
                            {(() => {
                              // Try to get payment method from various sources
                              if (payments.length > 0) {
                                const payment = payments[0];
                                return (
                                  payment.payment_method ||
                                  payment.method ||
                                  payment.paymentType ||
                                  "N/A"
                                );
                              }
                              return (
                                licenseDetail.payment_method ||
                                licenseDetail.paymentMethod ||
                                "N/A"
                              );
                            })()}
                            <br />
                            {licenseDetail.company_email}
                          </address>
                          <address>
                            <strong>License Start Date:</strong>
                            <br />
                            {licenseDetail.start_date
                              ? moment(licenseDetail.start_date).format(
                                  "MMM DD, YYYY"
                                )
                              : "N/A"}
                            <br />
                            <br />
                          </address>
                        </Col>
                        <Col sm={6} className="mt-3 text-sm-end">
                          <address>
                            <strong>License End Date:</strong>
                            <br />
                            {licenseDetail.end_date
                              ? moment(licenseDetail.end_date).format(
                                  "MMM DD, YYYY"
                                )
                              : "N/A"}
                            <br />
                            <br />
                          </address>
                        </Col>
                      </Row>
                      <div className="py-2 mt-3">
                        <h3 className="font-size-15 fw-bold">
                          License summary
                        </h3>
                      </div>
                      <div className="table-responsive">
                        <Table className="table-nowrap">
                          <thead>
                            <tr>
                              <th style={{ width: "70px" }}>No.</th>
                              <th>Item</th>
                              <th>Payment Date</th>
                              <th className="text-end">Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Array.isArray(payments) && payments.length > 0 ? (
                              map(payments, (payment, key) => (
                                <tr key={key}>
                                  <td>0{key + 1}</td>
                                  <td>
                                    License Payment -{" "}
                                    {licenseDetail.type || "License"}
                                  </td>
                                  <td>
                                    {payment.payment_date
                                      ? moment(payment.payment_date).format(
                                          "MMM DD, YYYY"
                                        )
                                      : "N/A"}
                                  </td>
                                  <td className="text-end">
                                    $
                                    {parseFloat(payment.amount || 0).toFixed(2)}
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td>01</td>
                                <td>
                                  License - {licenseDetail.type || "License"}
                                </td>
                                <td>
                                  {licenseDetail.payment_date
                                    ? moment(licenseDetail.payment_date).format(
                                        "MMM DD, YYYY"
                                      )
                                    : licenseDetail.createdAt
                                    ? moment(licenseDetail.createdAt).format(
                                        "MMM DD, YYYY"
                                      )
                                    : "N/A"}
                                </td>
                                <td className="text-end">
                                  $
                                  {parseFloat(licenseDetail.price || 0).toFixed(
                                    2
                                  )}
                                </td>
                              </tr>
                            )}
                            <tr>
                              <td colSpan={3} className="text-end">
                                Sub Total
                              </td>
                              <td className="text-end">${totals.subTotal}</td>
                            </tr>
                            <tr>
                              <td colSpan={3} className="border-0 text-end">
                                <strong>TVA (20%)</strong>
                              </td>
                              <td className="border-0 text-end">
                                ${totals.tva}
                              </td>
                            </tr>
                            <tr>
                              <td colSpan={3} className="border-0 text-end">
                                <strong>Total</strong>
                              </td>
                              <td className="border-0 text-end">
                                <h4 className="m-0">${totals.total}</h4>
                              </td>
                            </tr>
                          </tbody>
                        </Table>
                      </div>
                    </div>
                    <div className="d-print-none">
                      <div className="float-end">
                        <Link
                          to="#"
                          onClick={printInvoice}
                          className="btn btn-success me-2"
                          title="Print Invoice"
                        >
                          <i className="fa fa-print" />
                        </Link>
                        <Link
                          to="#"
                          onClick={downloadInvoice}
                          className="btn btn-success me-2"
                          title="Download Invoice"
                        >
                          <i className="fa fa-download" />
                        </Link>
                        <Link to="#" className="btn btn-primary w-md">
                          Send
                        </Link>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          )}
          {!licenseDetail && !loading && (
            <Row>
              <Col lg={12}>
                <Card>
                  <CardBody>
                    <div className="text-center">
                      <h4>Invoice not available</h4>
                      <p className="text-muted">
                        This license is not paid or could not be found. Only
                        paid licenses can generate invoices.
                      </p>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          )}
        </Container>
      </div>
      <ToastContainer />
    </React.Fragment>
  );
};

InvoiceDetail.propTypes = {
  router: PropTypes.shape({
    params: PropTypes.shape({
      id: PropTypes.string,
    }),
  }),
};

export default withRouter(InvoiceDetail);
