import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, CardBody, Button } from "reactstrap";
import PropTypes from "prop-types";
import ReactApexChart from "react-apexcharts";
import { Pie } from "react-chartjs-2";
import {
  format,
  eachDayOfInterval,
  startOfWeek,
  startOfMonth,
  endOfWeek,
  endOfMonth,
  subMonths,
} from "date-fns";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

//Import Breadcrumb
import Breadcrumbs from "../../components/Common/Breadcrumb";

//Import Images
import avatar from "../../assets/images/users/avatar-1.jpg";
import {
  getAllPayments,
  getAllLicenses,
  getPaymentsByCompanyId,
} from "../../services/licenseService";
import { getUserRole } from "../../utils/permissions";
import { toast } from "react-toastify";

// Helper function to get user info
const getUserInfo = () => {
  try {
    const authUser = localStorage.getItem("authUser");
    if (authUser) {
      return JSON.parse(authUser);
    }
    return null;
  } catch (error) {
    console.error("Error getting user info:", error);
    return null;
  }
};

function getChartData(payments, period) {
  const now = new Date();
  let labels = [];
  let data = [];

  if (period === "day") {
    // 24 hours of today
    labels = Array.from({ length: 24 }, (_, i) => `${i}:00`);
    data = labels.map((label, i) => {
      return payments
        .filter(
          (p) =>
            format(new Date(p.payment_date), "yyyy-MM-dd") ===
              format(now, "yyyy-MM-dd") &&
            new Date(p.payment_date).getHours() === i
        )
        .reduce((sum, p) => sum + Number(p.amount), 0);
    });
  } else if (period === "week") {
    const start = startOfWeek(now, { weekStartsOn: 1 });
    const end = endOfWeek(now, { weekStartsOn: 1 });
    labels = eachDayOfInterval({ start, end }).map((d) =>
      format(d, "yyyy-MM-dd")
    );
    data = labels.map((label) =>
      payments
        .filter((p) => format(new Date(p.payment_date), "yyyy-MM-dd") === label)
        .reduce((sum, p) => sum + Number(p.amount), 0)
    );
  } else if (period === "month") {
    const start = startOfMonth(now);
    const end = endOfMonth(now);
    labels = eachDayOfInterval({ start, end }).map((d) =>
      format(d, "yyyy-MM-dd")
    );
    data = labels.map((label) =>
      payments
        .filter((p) => format(new Date(p.payment_date), "yyyy-MM-dd") === label)
        .reduce((sum, p) => sum + Number(p.amount), 0)
    );
  } else if (period === "year") {
    labels = Array.from({ length: 12 }, (_, i) =>
      format(new Date(now.getFullYear(), i, 1), "yyyy-MM")
    );
    data = labels.map((label) =>
      payments
        .filter((p) => format(new Date(p.payment_date), "yyyy-MM") === label)
        .reduce((sum, p) => sum + Number(p.amount), 0)
    );
  }
  return { labels, data };
}

function getKpi(payments, type) {
  const now = new Date();
  if (type === "today") {
    return payments
      .filter(
        (p) =>
          format(new Date(p.payment_date), "yyyy-MM-dd") ===
          format(now, "yyyy-MM-dd")
      )
      .reduce((sum, p) => sum + Number(p.amount), 0);
  }
  if (type === "week") {
    const start = startOfWeek(now, { weekStartsOn: 1 });
    return payments
      .filter((p) => new Date(p.payment_date) >= start)
      .reduce((sum, p) => sum + Number(p.amount), 0);
  }
  if (type === "month") {
    const start = startOfMonth(now);
    return payments
      .filter((p) => new Date(p.payment_date) >= start)
      .reduce((sum, p) => sum + Number(p.amount), 0);
  }
  if (type === "all") {
    return payments.reduce((sum, p) => sum + Number(p.amount), 0);
  }
  return 0;
}

// WalletStats component
const WalletStats = ({ payments, licenses }) => {
  // Calculate available balance (here: total payments)
  const availableBalance = payments.reduce(
    (sum, p) => sum + Number(p.amount),
    0
  );

  // Export invoice functionality
  const exportInvoice = () => {
    // Filter paid licenses for invoice generation
    const paidLicenses = licenses.filter(
      (license) =>
        license.status === "paid" ||
        license.status === "succeeded" ||
        license.status === "validated"
    );

    if (paidLicenses.length === 0) {
      toast.warning("No paid licenses found to generate invoice.");
      return;
    }

    // Create invoice content
    const invoiceContent = `
      <div style="padding: 20px; font-family: Arial, sans-serif;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h2>INVOICE SUMMARY</h2>
          <p>Generated on: ${format(new Date(), "dd/MM/yyyy HH:mm")}</p>
        </div>
        
        <div style="margin-bottom: 20px;">
          <h3>Payment Summary</h3>
          <p><strong>Total Payments:</strong> $${availableBalance.toFixed(
            2
          )}</p>
          <p><strong>Number of Payments:</strong> ${payments.length}</p>
          <p><strong>Active Licenses:</strong> ${paidLicenses.length}</p>
        </div>

        <div style="margin-bottom: 20px;">
          <h3>License Details</h3>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
            <thead>
              <tr style="background-color: #f8f9fa;">
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">License Key</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Company Email</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Status</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Price</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">End Date</th>
              </tr>
            </thead>
            <tbody>
              ${paidLicenses
                .map(
                  (license) => `
                <tr>
                  <td style="border: 1px solid #ddd; padding: 8px;">${
                    license.license_key || "N/A"
                  }</td>
                  <td style="border: 1px solid #ddd; padding: 8px;">${
                    license.company_email || "N/A"
                  }</td>
                  <td style="border: 1px solid #ddd; padding: 8px;">${
                    license.status
                  }</td>
                  <td style="border: 1px solid #ddd; padding: 8px;">$${
                    license.price || 0
                  }</td>
                  <td style="border: 1px solid #ddd; padding: 8px;">${
                    license.end_date || "N/A"
                  }</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <div style="margin-bottom: 20px;">
          <h3>Payment History</h3>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
            <thead>
              <tr style="background-color: #f8f9fa;">
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Date</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Amount</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Status</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Currency</th>
              </tr>
            </thead>
            <tbody>
              ${payments
                .slice(0, 10)
                .map(
                  (payment) => `
                <tr>
                  <td style="border: 1px solid #ddd; padding: 8px;">${format(
                    new Date(payment.payment_date),
                    "dd/MM/yyyy"
                  )}</td>
                  <td style="border: 1px solid #ddd; padding: 8px;">$${
                    payment.amount
                  }</td>
                  <td style="border: 1px solid #ddd; padding: 8px;">${
                    payment.status
                  }</td>
                  <td style="border: 1px solid #ddd; padding: 8px;">${
                    payment.currency || "USD"
                  }</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px solid #ddd;">
          <h3>Total Amount: $${availableBalance.toFixed(2)}</h3>
        </div>
      </div>
    `;

    // Create a temporary div to render the invoice content
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = invoiceContent;
    tempDiv.style.position = "absolute";
    tempDiv.style.left = "-9999px";
    tempDiv.style.top = "0";
    document.body.appendChild(tempDiv);

    // Generate PDF
    html2canvas(tempDiv, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
    })
      .then((canvas) => {
        const imgData = canvas.toDataURL("image/jpeg", 1.0);
        const pdf = new jsPDF("p", "mm", "a4");
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const imgProps = { width: canvas.width, height: canvas.height };

        if (!imgProps.width || !imgProps.height) {
          toast.error("Failed to capture invoice content. Please try again.");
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

        // Generate filename with current date
        const fileName = `wallet_invoice_${format(
          new Date(),
          "yyyy-MM-dd_HH-mm"
        )}.pdf`;
        pdf.save(fileName);

        // Clean up
        document.body.removeChild(tempDiv);
        toast.success("Invoice exported successfully!");
      })
      .catch((err) => {
        toast.error("Error generating PDF: " + err.message);
        console.error(err);
        // Clean up
        if (document.body.contains(tempDiv)) {
          document.body.removeChild(tempDiv);
        }
      });
  };

  // This month
  const now = new Date();
  const startMonth = startOfMonth(now);
  const inThisMonth = payments
    .filter((p) => new Date(p.payment_date) >= startMonth)
    .reduce((sum, p) => sum + Number(p.amount), 0);

  // Last month
  const startLastMonth = startOfMonth(subMonths(now, 1));
  const endLastMonth = startMonth;
  const lastMonth = payments
    .filter(
      (p) =>
        new Date(p.payment_date) >= startLastMonth &&
        new Date(p.payment_date) < endLastMonth
    )
    .reduce((sum, p) => sum + Number(p.amount), 0);

  // Comparison
  const diff = inThisMonth - lastMonth;
  const percent = lastMonth === 0 ? 100 : ((diff / lastMonth) * 100).toFixed(2);
  const isUp = diff >= 0;

  // New stats
  const numPayments = payments.length;
  const avgPayment = numPayments
    ? (availableBalance / numPayments).toFixed(2)
    : 0;
  const biggestPayment = payments.length
    ? Math.max(...payments.map((p) => Number(p.amount)))
    : 0;
  const activeLicenses = licenses.filter((l) => l.status === "paid").length;
  const lastPayment = payments.length
    ? format(
        new Date(Math.max(...payments.map((p) => new Date(p.payment_date)))),
        "yyyy-MM-dd"
      )
    : "N/A";

  return (
    <Card style={{ minHeight: 420 }}>
      <CardBody>
        <h4 className="card-title mb-4">Wallet Stats</h4>
        <Row>
          <Col sm="6">
            <p className="text-muted mb-2">Available Balance</p>
            <h5>${availableBalance}</h5>
          </Col>
          <Col sm="6" className="text-sm-end mt-4 mt-sm-0">
            <p className="text-muted mb-2">Since last month</p>
            <h5>
              {diff >= 0 ? "+" : ""}
              {diff}{" "}
              <span
                className={`badge bg-${
                  isUp ? "success" : "danger"
                } ms-2 align-bottom`}
              >
                {percent}%{" "}
                {isUp ? (
                  <i className="bx bx-up-arrow-alt" />
                ) : (
                  <i className="bx bx-down-arrow-alt" />
                )}
              </span>
            </h5>
          </Col>
        </Row>

        <Row className="mt-3 border-top pt-3">
          <Col sm="6">
            <p className="text-muted mb-1">Payments this Month</p>
            <h6>{numPayments}</h6>
          </Col>
          <Col sm="6">
            <p className="text-muted mb-1">Avg Payment</p>
            <h6>${avgPayment}</h6>
          </Col>
        </Row>
        <Row>
          <Col sm="6">
            <p className="text-muted mb-1">Biggest Payment</p>
            <h6>${biggestPayment}</h6>
          </Col>
          <Col sm="6">
            <p className="text-muted mb-1">Active Licenses</p>
            <h6>{activeLicenses}</h6>
          </Col>
        </Row>
        <Row>
          <Col sm="12">
            <p className="text-muted mb-1">Last Payment</p>
            <h6>{lastPayment}</h6>
          </Col>
        </Row>
      </CardBody>
      <CardBody className="border-top pt-3">
        <p className="text-muted mb-1">In this month</p>
        <div className="text-center">
          <div className="font-size-24 text-primary mb-2">
            <i className="bx bx-import" />
          </div>
          <h5>{inThisMonth}</h5>
          <Button color="primary" className="mt-2" onClick={exportInvoice}>
            <i className="bx bx-download me-2" />
            Export Invoice
          </Button>
        </div>
      </CardBody>
    </Card>
  );
};

WalletStats.propTypes = {
  payments: PropTypes.array.isRequired,
  licenses: PropTypes.array.isRequired,
};

const Mywallet = () => {
  //meta title
  document.title = "Exchange | Skote - Vite React Admin & Dashboard Template";

  const [payments, setPayments] = useState([]);
  const [licenses, setLicenses] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState("month");

  // Get user info and role
  const userRole = getUserRole();
  const userInfo = getUserInfo();

  // Fetch real data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Payments - Use specific endpoint for company managers
        let paymentsRes;
        if (
          ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(userRole) &&
          userInfo?.company
        ) {
          console.log("Fetching payments for company:", userInfo.company._id);
          paymentsRes = await getPaymentsByCompanyId(userInfo.company._id);
        } else {
          paymentsRes = await getAllPayments();
        }

        let paymentsData = [];
        if (
          paymentsRes.data &&
          paymentsRes.data.data &&
          Array.isArray(paymentsRes.data.data.data)
        ) {
          paymentsData = paymentsRes.data.data.data;
        } else if (paymentsRes.data && Array.isArray(paymentsRes.data)) {
          paymentsData = paymentsRes.data;
        }

        // Frontend filtering for other roles (ADMIN_AGENCY)
        let filteredPaymentsData = paymentsData;
        if (userRole === "ADMIN_AGENCY" && userInfo?.agency) {
          filteredPaymentsData = paymentsData.filter(
            (payment) => payment.mongo_agency_id === userInfo.agency.toString()
          );
        }

        setPayments(filteredPaymentsData);

        // Licenses
        const licensesRes = await getAllLicenses();
        let licensesData = [];
        if (
          licensesRes.data &&
          licensesRes.data.data &&
          Array.isArray(licensesRes.data.data)
        ) {
          licensesData = licensesRes.data.data;
        } else if (licensesRes.data && Array.isArray(licensesRes.data)) {
          licensesData = licensesRes.data;
        }

        // Frontend filtering for licenses based on user role and company/agency
        let filteredLicensesData = licensesData;
        if (
          ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(userRole) &&
          userInfo?.company
        ) {
          filteredLicensesData = licensesData.filter(
            (license) => license.mongo_company_id === userInfo.company._id
          );
        } else if (userRole === "ADMIN_AGENCY" && userInfo?.agency) {
          filteredLicensesData = licensesData.filter(
            (license) => license.mongo_agency_id === userInfo.agency.toString()
          );
        }

        setLicenses(filteredLicensesData);
      } catch (err) {
        console.error("Error fetching data:", err);
        setPayments([]);
        setLicenses([]);
      }
    };
    fetchData();
  }, []);

  const { labels, data } = getChartData(payments, selectedPeriod);

  const chartSeries = [{ name: "Payments", data }];
  const chartOptions = {
    chart: { type: "line", toolbar: { show: false } },
    stroke: { curve: "smooth", width: 3 },
    markers: { size: 5 },
    xaxis: {
      categories: labels,
      labels: { rotate: -45, style: { fontSize: "12px" } },
    },
    yaxis: { title: { text: "Amount ($)" } },
    tooltip: {
      x: {
        format:
          selectedPeriod === "year"
            ? "MMM yyyy"
            : selectedPeriod === "month" || selectedPeriod === "week"
            ? "dd MMM"
            : "HH:mm",
      },
    },
    grid: { borderColor: "#f1f1f1" },
    colors: ["#556ee6"],
  };

  // const notofications = [
  //   {
  //     date: "15 Mar",
  //     desc: "If several languages coalesce of the resulting.",
  //   },
  //   {
  //     date: "14 Mar",
  //     desc: "New common language will be more simple and regular than the existing.",
  //   },
  //   {
  //     date: "13 Mar",
  //     desc: "It will seem like simplified English as a skeptical Cambridge.",
  //   },
  //   { date: "13 Mar", desc: "To achieve this, it would be necessary." },
  //   { date: "12 Mar", desc: "Cum sociis natoque penatibus et magnis dis." },
  //   {
  //     date: "11 Mar",
  //     desc: "New common language will be more simple and regular than the existing.",
  //   },
  //   {
  //     date: "10 Mar",
  //     desc: "It will seem like simplified English as a skeptical Cambridge.",
  //   },
  //   { date: "9 Mar", desc: "To achieve this, it would be necessary." },
  // ];

  // License status counts - Updated to match your Laravel model
  const licenseStatusCounts = {
    pending: licenses.filter((l) => l.status === "pending").length,
    paid: licenses.filter((l) => l.status === "paid").length,
    expired: licenses.filter((l) => l.status === "expired").length,
    cancelled: licenses.filter((l) => l.status === "cancelled").length,
    pending_verification: licenses.filter(
      (l) => l.status === "pending_verification"
    ).length,
  };

  // License Request status counts - Updated to match your Laravel model
  const licenseRequestStatusCounts = {
    pending: [], // No longer needed
    validated: [], // No longer needed
    rejected: [], // No longer needed
    expired: [], // No longer needed
  };

  const licenseStatusData = {
    labels: ["Pending", "Paid", "Expired", "Cancelled", "Pending Verification"],
    datasets: [
      {
        data: [
          licenseStatusCounts.pending,
          licenseStatusCounts.paid,
          licenseStatusCounts.expired,
          licenseStatusCounts.cancelled,
          licenseStatusCounts.pending_verification,
        ],
        backgroundColor: [
          "#f39c12", // pending
          "#27ae60", // paid
          "#e74c3c", // expired
          "#95a5a6", // cancelled
          "#8e44ad", // pending_verification
        ],
      },
    ],
  };

  const licenseRequestStatusData = {
    labels: ["Pending", "Validated", "Rejected", "Expired"],
    datasets: [
      {
        data: [
          licenseRequestStatusCounts.pending,
          licenseRequestStatusCounts.validated,
          licenseRequestStatusCounts.rejected,
          licenseRequestStatusCounts.expired,
        ],
        backgroundColor: [
          "#f39c12", // pending
          "#27ae60", // validated
          "#e74c3c", // rejected
          "#95a5a6", // expired
        ],
      },
    ],
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs title="Analytics" breadcrumbItem="Analytics" />

          {/* Role-based info message */}
          {(() => {
            const userRole = getUserRole();
            if (
              [
                "COMPANY_MANAGER",
                "FINANCE_COMPANY_MANAGER",
                "ADMIN_AGENCY",
              ].includes(userRole)
            ) {
              return (
                <Row>
                  <Col xs="12">
                    <div className="alert alert-info" role="alert">
                      <i className="mdi mdi-information-outline me-2"></i>
                      You are viewing analytics filtered for your{" "}
                      {userRole === "ADMIN_AGENCY" ? "agency" : "company"}.
                    </div>
                  </Col>
                </Row>
              );
            }
            return null;
          })()}

          <Row>
            <Col lg="12">
              <Card>
                <CardBody>
                  <div className="d-flex">
                    <div className="flex-shrink-0 me-3">
                      <img
                        src={userInfo?.photo || avatar}
                        alt=""
                        className="avatar-md rounded-circle img-thumbnail"
                        onError={(e) => {
                          e.target.src = avatar;
                        }}
                      />
                    </div>
                    <div className="flex-grow-1 align-self-center">
                      <div className="text-muted">
                        <h5>
                          {userInfo?.fullName || userInfo?.name || "User"}
                        </h5>
                        <p className="mb-1">
                          {userInfo?.email || "No email available"}
                        </p>
                        <p className="mb-0 text-muted small">
                          {userRole === "COMPANY_MANAGER" && "Company Manager"}
                          {userRole === "FINANCE_COMPANY_MANAGER" &&
                            "Finance Manager"}
                          {userRole === "ADMIN_AGENCY" && "Agency Admin"}
                          {userRole === "SUPER_ADMIN_ABSHORE" && "Super Admin"}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>

          <Row>
            <Col xl="8">
              <Card>
                <CardBody>
                  <h4 className="card-title mb-4">Successful Payments</h4>
                  <Row className="align-items-center mb-3">
                    {/* Filter Buttons */}
                    <Col xs="12" md="6" className="mb-2 mb-md-0">
                      <Button
                        color={selectedPeriod === "day" ? "primary" : "light"}
                        onClick={() => setSelectedPeriod("day")}
                      >
                        Day
                      </Button>{" "}
                      <Button
                        color={selectedPeriod === "week" ? "primary" : "light"}
                        onClick={() => setSelectedPeriod("week")}
                      >
                        Week
                      </Button>{" "}
                      <Button
                        color={selectedPeriod === "month" ? "primary" : "light"}
                        onClick={() => setSelectedPeriod("month")}
                      >
                        Month
                      </Button>{" "}
                      <Button
                        color={selectedPeriod === "year" ? "primary" : "light"}
                        onClick={() => setSelectedPeriod("year")}
                      >
                        Year
                      </Button>
                    </Col>
                    {/* KPIs */}
                    <Col xs="15" md="6">
                      <Row>
                        <Col xs="6" sm="3">
                          <div>
                            <p className="text-muted mb-1">Today</p>
                            <h5>${getKpi(payments, "today")}</h5>
                          </div>
                        </Col>
                        <Col xs="6" sm="3">
                          <div>
                            <p className="text-muted mb-1">Last 7 Days</p>
                            <h5>${getKpi(payments, "week")}</h5>
                          </div>
                        </Col>
                        <Col xs="6" sm="4">
                          <div>
                            <p className="text-muted mb-1">Last 30 Days</p>
                            <h5>${getKpi(payments, "month")}</h5>
                          </div>
                        </Col>
                      </Row>
                    </Col>
                  </Row>
                  <div id="line-chart" dir="ltr">
                    <ReactApexChart
                      series={chartSeries}
                      options={chartOptions}
                      type="line"
                      height={310}
                    />
                  </div>
                </CardBody>
              </Card>
            </Col>

            <Col xl="4">
              <WalletStats payments={payments} licenses={licenses} />
            </Col>
          </Row>

          <Row>
            <Col xl="12">
              <Card>
                <CardBody>
                  <h4 className="card-title mb-4">Latest Licenses :</h4>
                  <div className="table-responsive">
                    <table className="table table-bordered mb-0">
                      <thead>
                        <tr>
                          <th>License</th>
                          <th>Company</th>
                          <th>Status</th>
                          <th>Expires</th>
                          <th>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {licenses
                          .sort(
                            (a, b) =>
                              new Date(b.start_date) - new Date(a.start_date)
                          )
                          .slice(0, 5)
                          .map((lic) => (
                            <tr key={lic.id}>
                              <td>{lic.license_key}</td>
                              <td>{lic.company_email}</td>
                              <td>{lic.status}</td>
                              <td>{lic.end_date}</td>
                              <td>${lic.price}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* <Row>
              <Col xl="6">
                <Card>
                  <CardBody>
                    <h4 className="card-title mb-4">Notifications</h4>

                    <SimpleBar style={{ maxHeight: "310px" }}>
                      <ul className="verti-timeline list-unstyled">
                        {notofications.map((notification, key) => (
                          <li key={key} className="event-list">
                            <div className="event-timeline-dot">
                              <i className="bx bx-right-arrow-circle font-size-18" />
                            </div>
                            <div className="d-flex">
                              <div className="flex-shrink-0 me-3">
                                <h5 className="font-size-14">
                                  {notification.date}{" "}
                                  <i className="bx bx-right-arrow-alt font-size-16 text-primary align-middle ms-2" />
                                </h5>
                              </div>
                              <div className="flex-grow-1">
                                <div>{notification.desc}</div>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </SimpleBar>
                  </CardBody>
                </Card>
              </Col>
            </Row> */}

          <Row>
            <Col xl="6">
              <Card>
                <CardBody>
                  <h4 className="card-title mb-4">License Status</h4>
                  <div style={{ maxWidth: 250, margin: "0 auto" }}>
                    <Pie data={licenseStatusData} height={200} width={200} />
                  </div>
                </CardBody>
              </Card>
            </Col>
            <Col xl="6">
              <Card>
                <CardBody>
                  <h4 className="card-title mb-4">License Request Status</h4>
                  <div style={{ maxWidth: 250, margin: "0 auto" }}>
                    <Pie
                      data={licenseRequestStatusData}
                      height={200}
                      width={200}
                    />
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default Mywallet;
