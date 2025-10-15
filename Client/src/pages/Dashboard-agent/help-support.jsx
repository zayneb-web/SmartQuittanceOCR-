import React, { useState } from "react";
import { Card, CardBody, Button, Row, Col, Badge, Collapse } from "reactstrap";
import { Link } from "react-router-dom";

const HelpSupport = () => {
  const [openFAQ, setOpenFAQ] = useState(null);

  const supportChannels = [
    {
      title: "Live Chat",
      description: "Get instant help from our support team",
      icon: "bx bx-message-square-dots",
      color: "primary",
      action: "Start Chat",
      link: "#",
    },
    {
      title: "Email Support",
      description: "Send us a detailed message",
      icon: "bx bx-envelope",
      color: "info",
      action: "Send Email",
      link: "mailto:support@abshore.com",
    },
    {
      title: "Phone Support",
      description: "Call us for urgent assistance",
      icon: "bx bx-phone",
      color: "success",
      action: "Call Now",
      link: "tel:+1234567890",
    },
    {
      title: "Documentation",
      description: "Browse our comprehensive guides",
      icon: "bx bx-book-open",
      color: "warning",
      action: "View Docs",
      link: "/help-support/upload-guide",
    },
  ];

  const quickLinks = [
    {
      title: "How to Upload Quittances",
      icon: "bx bx-upload",
      link: "/help-support/upload-guide",
    },
    {
      title: "Generate Reports",
      icon: "bx bx-file-blank",
      link: "/reports",
    },
    {
      title: "User Management",
      icon: "bx bx-user",
      link: "/agents",
    },
  ];

  const faqs = [
    {
      question: "How do I upload a quittance document?",
      answer:
        "Simply drag and drop your quittance file into the upload area or click the upload button to select files from your computer. Supported formats include PDF, JPG, PNG, and TIFF.",
    },
    {
      question: "How long does OCR processing take?",
      answer:
        "OCR processing typically takes 10-30 seconds depending on the document complexity and server load. You'll receive a notification when processing is complete.",
    },
    {
      question: "What if OCR extraction fails?",
      answer:
        "If OCR extraction fails, you can manually edit the extracted data or try uploading a clearer image. Our support team can also help troubleshoot specific issues.",
    },
    {
      question: "How do I export my data?",
      answer:
        "You can export your processed quittance data in multiple formats including PDF, Excel, and CSV. Use the export button in the quittance details page.",
    },
  ];

  return (
    <React.Fragment>
      <Card className="border-0 shadow-sm h-100" style={{ height: "500px" }}>
        <CardBody className="p-3">
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="card-title mb-0">
              <i className="bx bx-help-circle me-2"></i>
              Help & Support
            </h5>
            <Badge color="success" className="fs-6">
              <i className="bx bx-check-circle me-1"></i>
              Online
            </Badge>
          </div>

          {/* Support Channels */}
          <div className="mb-4">
            <h6 className="mb-3">
              <i className="bx bx-headphone me-2"></i>
              Get Help
            </h6>
            <Row className="g-2">
              {supportChannels.map((channel, index) => (
                <Col key={index} xs="6">
                  <div
                    className="p-2 rounded text-center border"
                    style={{ backgroundColor: "#f8f9fa" }}
                  >
                    <i
                      className={`bx ${channel.icon} fs-3 text-${channel.color} mb-2`}
                    ></i>
                    <h6 className="mb-1 small fw-bold">{channel.title}</h6>
                    <p className="mb-2 small text-muted">
                      {channel.description}
                    </p>
                    <Button
                      color={channel.color}
                      size="sm"
                      className="w-100"
                      tag={
                        channel.link.startsWith("http") ||
                        channel.link.startsWith("mailto") ||
                        channel.link.startsWith("tel")
                          ? "a"
                          : Link
                      }
                      to={
                        channel.link.startsWith("http") ||
                        channel.link.startsWith("mailto") ||
                        channel.link.startsWith("tel")
                          ? undefined
                          : channel.link
                      }
                      href={
                        channel.link.startsWith("http") ||
                        channel.link.startsWith("mailto") ||
                        channel.link.startsWith("tel")
                          ? channel.link
                          : undefined
                      }
                    >
                      {channel.action}
                    </Button>
                  </div>
                </Col>
              ))}
            </Row>
          </div>

          {/* Quick Links */}
          <div className="mb-3">
            <h6 className="mb-2">
              <i className="bx bx-link me-2"></i>
              Quick Links
            </h6>
            <div className="row g-2">
              {quickLinks.map((link, index) => (
                <div key={index} className="col-6">
                  <Link
                    to={link.link}
                    className="d-flex align-items-center p-2 rounded text-decoration-none"
                    style={{ backgroundColor: "#f8f9fa" }}
                  >
                    <i className={`bx ${link.icon} fs-4 text-primary me-2`}></i>
                    <span className="small fw-semibold">{link.title}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Section */}
          <div>
            <h6 className="mb-2">
              <i className="bx bx-question-mark me-2"></i>
              Frequently Asked Questions
            </h6>
            <div className="faq-list">
              {faqs.map((faq, index) => (
                <div key={index} className="mb-2">
                  <Button
                    color="link"
                    className="text-start p-0 mb-1 text-decoration-none"
                    onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                  >
                    <i
                      className={`bx ${
                        openFAQ === index
                          ? "bx-chevron-down"
                          : "bx-chevron-right"
                      } me-2`}
                    ></i>
                    <span className="small fw-semibold">{faq.question}</span>
                  </Button>
                  <Collapse isOpen={openFAQ === index}>
                    <div className="ps-4 pb-2 small text-muted">
                      {faq.answer}
                    </div>
                  </Collapse>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-3 pt-2 border-top">
            <div className="d-flex justify-content-between align-items-center">
              <small className="text-muted">
                <i className="bx bx-time me-1"></i>
                Support Hours: 9AM - 6PM
              </small>
              <Link to="#" className="btn btn-sm btn-outline-primary">
                <i className="bx bx-plus me-1"></i>
                New Ticket
              </Link>
            </div>
          </div>
        </CardBody>
      </Card>
    </React.Fragment>
  );
};

export default HelpSupport;
