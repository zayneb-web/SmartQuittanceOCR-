import React from "react";
import { Container, Row, Col } from "reactstrap";
import { useSelector } from "react-redux";

// Import Components
import Section from "./Section";
import AgencyStats from "./AgencyStats";
import LicenseStats from "./LicenseStats";
import PaymentStats from "./PaymentStats";
import AgencyList from "./AgencyList";
import License from "./LicenseRequests";
import PaymentHistory from "./PaymentHistory";
import AgencyGrowthChart from "./AgencyGrowthChart";
import QuittanceStats from "./QuittanceStats";
import LicenseStatusChart from "./LicenseStatusChart";
import PaymentTrendsChart from "./PaymentTrendsChart";

const DashboardCompanyManager = () => {
  document.title = "Company Manager Dashboard | Abshore";

  let user = useSelector((state) => state.auth && state.auth.user);
  if (!user) {
    const stored = localStorage.getItem("authUser");
    if (stored) user = JSON.parse(stored);
  }

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Section />
          <Row>
            <Col xl={3} md={6}>
              <AgencyStats />
            </Col>
            <Col xl={3} md={6}>
              <PaymentStats />
            </Col>
            <Col xl={3} md={6}>
              <LicenseStats />
            </Col>
            <Col xl={3} md={6}>
              <QuittanceStats />
            </Col>
          </Row>
          <Row>
            <Col xl={9}>
              <AgencyGrowthChart />
            </Col>
            <Col xl={3}>
              <LicenseStatusChart />
            </Col>
          </Row>

          <Row>
            <Col xl={12}>
              <PaymentTrendsChart />
            </Col>
          </Row>
            <Row>
            <Col xl={6}>
              <AgencyList />
            </Col>
            <Col xl={6}>
              <License />
            </Col>
          </Row>

          <Row>
            <Col xl={12}>
              <PaymentHistory />
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default DashboardCompanyManager;
