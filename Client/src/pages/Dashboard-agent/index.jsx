import React from "react";
import { Container, Row, Col } from "reactstrap";

//Import Breadcrumb
import Breadcrumbs from "../../components/Common/Breadcrumb";

//Import Components
import CardUser from "./card-user";
import MiniWidget from "./mini-widget";
import Earning from "./earning";
import QuittanceStatus from "./total-selling-product";
import QuickActions from "./tasks";
import ChatBox from "./chat-box";
import AgentPerformance from "./agent-performance";
import RecentActivities from "./recent-activities";


const DashboardAgent = () => {
  //meta title
  document.title = "Agency Admin Dashboard | Abshore";

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs title="Dashboards" breadcrumbItem="Agency Admin" />

          {/* User Profile Section */}
          <CardUser />

          {/* Stats Cards - Horizontal Layout */}
          <Row className="mb-4">
            <MiniWidget />
          </Row>

          {/* Main Dashboard Content */}
          <Row className="mb-4">
            {/* Quittance Evolution Chart */}
            <Col xl="8">
              <Earning />
            </Col>

            {/* Recent Activities */}
            <Col xl="4">
              <RecentActivities />
            </Col>
          </Row>

          {/* Quick Actions Row */}
          <Row className="mb-4">
            <Col xl="12" className="mb-3">
              <QuickActions />
            </Col>
          </Row>

          {/* Quittance Status and Chat Row */}
          <Row className="mb-4">
            <Col xl="6" className="mb-3">
              <QuittanceStatus />
            </Col>
            <Col xl="6" className="mb-3">
              <ChatBox />
            </Col>
          </Row>

         

          {/* Agent Performance - Full Width */}
          <Row>
            <Col xl="12">
              <AgentPerformance />
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default DashboardAgent;
