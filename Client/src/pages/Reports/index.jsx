import React from "react";
import { Container, Row, Col } from "reactstrap";
import Breadcrumbs from "../../components/Common/Breadcrumb";
import Reports from "../Dashboard-agent/reports";

const ReportsPage = () => {
  //meta title
  document.title = "Reports & Analytics | Abshore";

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs
            title="Reports & Analytics"
            breadcrumbItem="Analytics Dashboard"
          />

          <Row>
            <Col lg="12">
              <Reports />
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default ReportsPage;
