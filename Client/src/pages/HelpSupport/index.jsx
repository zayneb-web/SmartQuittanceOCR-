import React from "react";
import { Container, Row, Col } from "reactstrap";
import Breadcrumbs from "../../components/Common/Breadcrumb";
import HelpSupport from "../Dashboard-agent/help-support";

const HelpSupportPage = () => {
  //meta title
  document.title = "Help & Support | Abshore";

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs title="Help & Support" breadcrumbItem="Support Center" />

          <Row>
            <Col lg="12">
              <HelpSupport />
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default HelpSupportPage;
