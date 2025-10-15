import React, { useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardTitle,
  Col,
  Container,
  Form,
  Input,
  Label,
  Row,
  FormFeedback,
} from "reactstrap";
import * as yup from "yup";
import { useFormik } from "formik";
import Select from "react-select";
import { ToastContainer, toast } from "react-toastify";
import moment from "moment";
import { useNavigate } from "react-router-dom";

//Import Breadcrumb
import Breadcrumbs from "../../components/Common/Breadcrumb";

// Import API service
import { createLicense } from "../../services/licenseService";

const CreateLicense = () => {
  //meta title
  document.title =
    "Create License | Skote - Vite React Admin & Dashboard Template";

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // License type options
  const licenseTypeOptions = [
    { value: "basic", label: "Basic ($50)" },
    { value: "professional", label: "Professional ($100)" },
    { value: "enterprise", label: "Enterprise ($150)" },
  ];

  // License status options
  const licenseStatusOptions = [
    { value: "pending", label: "Pending" },
    { value: "paid", label: "Paid" },
    { value: "expired", label: "Expired" },
    { value: "cancelled", label: "Cancelled" },
    { value: "pending_verification", label: "Pending Verification" },
  ];

  const formik = useFormik({
    initialValues: {
      type: "",
      status: "pending",
      start_date: "",
      end_date: "",
      price: "",
      description: "",
      license_key: "",
      company_email: "",
    },
    validationSchema: yup.object().shape({
      type: yup.string().required("Please select a license type"),
      status: yup.string().required("Please select a status"),
      start_date: yup.date().required("Please select a start date"),
      end_date: yup.date().required("Please select an end date"),
      price: yup.number().required("Please enter a price"),
      description: yup.string().optional("Please enter a description"),
      license_key: yup.string().optional("Please enter a license key"),
      company_email: yup
        .string()
        .email("Please enter a valid email")
        .required("Please enter company email"),
    }),
    onSubmit: async (values) => {
      try {
        setLoading(true);
        const licenseData = {
          ...values,
          license_key:
            values.license_key ||
            `LIC-${Date.now()}-${Math.random()
              .toString(36)
              .substr(2, 9)
              .toUpperCase()}`,
          requested_at: moment().format("YYYY-MM-DD HH:mm:ss"),
        };
        await createLicense(licenseData);
        toast.success("License created successfully!");
        formik.resetForm();
        setTimeout(() => {
          navigate("/licenses");
        }, 1000);
      } catch {
        toast.error("Error creating license. Please try again.");
      } finally {
        setLoading(false);
      }
    },
  });

  // When license type changes, update price
  const handleTypeChange = (selectedOption) => {
    formik.setFieldValue("type", selectedOption.value);
    formik.setFieldValue("price", getPriceForType(selectedOption.value));
  };

  // Get price based on license type
  const getPriceForType = (type) => {
    switch (type) {
      case "basic":
        return 50;
      case "professional":
        return 100;
      case "enterprise":
        return 150;
      default:
        return 0;
    }
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumb */}
          <Breadcrumbs
            title="License Management"
            breadcrumbItem="Create License"
          />

          <Row>
            <Col xs="12">
              <Card>
                <CardBody>
                  <CardTitle tag="h4">License Information</CardTitle>
                  <p className="card-title-desc mb-4">
                    Fill all information below to create a new license
                  </p>

                  <Form onSubmit={formik.handleSubmit} autoComplete="off">
                    <Row>
                      <Col sm="6">
                        <div className="mb-3">
                          <Label htmlFor="type">License Type</Label>
                          <Select
                            name="type"
                            options={licenseTypeOptions}
                            className="select2"
                            placeholder="Select License Type"
                            value={licenseTypeOptions.find(
                              (option) => option.value === formik.values.type
                            )}
                            onChange={handleTypeChange}
                          />
                          {formik.errors.type && formik.touched.type ? (
                            <span className="text-danger">
                              {formik.errors.type}
                            </span>
                          ) : null}
                        </div>
                        <div className="mb-3">
                          <Label htmlFor="status">Status</Label>
                          <Select
                            name="status"
                            options={licenseStatusOptions}
                            className="select2"
                            placeholder="Select Status"
                            value={licenseStatusOptions.find(
                              (option) => option.value === formik.values.status
                            )}
                            onChange={(selectedOption) =>
                              formik.setFieldValue(
                                "status",
                                selectedOption?.value || ""
                              )
                            }
                          />
                          {formik.errors.status && formik.touched.status ? (
                            <span className="text-danger">
                              {formik.errors.status}
                            </span>
                          ) : null}
                        </div>
                        <div className="mb-3">
                          <Label htmlFor="price">Price</Label>
                          <Input
                            id="price"
                            name="price"
                            type="number"
                            placeholder="Price"
                            value={formik.values.price}
                            onChange={formik.handleChange}
                            invalid={
                              formik.touched.price && formik.errors.price
                                ? true
                                : false
                            }
                          />
                          {formik.errors.price && formik.touched.price ? (
                            <FormFeedback type="invalid">
                              {formik.errors.price}
                            </FormFeedback>
                          ) : null}
                        </div>
                      </Col>

                      <Col sm="6">
                        <div className="mb-3">
                          <Label htmlFor="start_date">Start Date</Label>
                          <Input
                            id="start_date"
                            name="start_date"
                            type="date"
                            value={formik.values.start_date}
                            onChange={formik.handleChange}
                            invalid={
                              formik.touched.start_date &&
                              formik.errors.start_date
                                ? true
                                : false
                            }
                          />
                          {formik.errors.start_date &&
                          formik.touched.start_date ? (
                            <FormFeedback type="invalid">
                              {formik.errors.start_date}
                            </FormFeedback>
                          ) : null}
                        </div>
                        <div className="mb-3">
                          <Label htmlFor="end_date">End Date</Label>
                          <Input
                            id="end_date"
                            name="end_date"
                            type="date"
                            value={formik.values.end_date}
                            onChange={formik.handleChange}
                            invalid={
                              formik.touched.end_date && formik.errors.end_date
                                ? true
                                : false
                            }
                          />
                          {formik.errors.end_date && formik.touched.end_date ? (
                            <FormFeedback type="invalid">
                              {formik.errors.end_date}
                            </FormFeedback>
                          ) : null}
                        </div>

                        <div className="mb-3">
                          <Label htmlFor="company_email">Company Email</Label>
                          <Input
                            id="company_email"
                            name="company_email"
                            type="email"
                            placeholder="Enter Company Email"
                            value={formik.values.company_email}
                            onChange={formik.handleChange}
                            invalid={
                              formik.touched.company_email &&
                              formik.errors.company_email
                                ? true
                                : false
                            }
                          />
                          {formik.errors.company_email &&
                          formik.touched.company_email ? (
                            <FormFeedback type="invalid">
                              {formik.errors.company_email}
                            </FormFeedback>
                          ) : null}
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm="12">
                        <div className="mb-3">
                          <Label htmlFor="license_key">License Key</Label>
                          <Input
                            id="license_key"
                            name="license_key"
                            type="text"
                            placeholder="License Key (auto-generated if empty)"
                            value={formik.values.license_key}
                            onChange={formik.handleChange}
                            invalid={
                              formik.touched.license_key &&
                              formik.errors.license_key
                                ? true
                                : false
                            }
                          />
                          {formik.errors.license_key &&
                          formik.touched.license_key ? (
                            <FormFeedback type="invalid">
                              {formik.errors.license_key}
                            </FormFeedback>
                          ) : null}
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col sm="12">
                        <div className="mb-3">
                          <Label htmlFor="description">Description</Label>
                          <Input
                            tag="textarea"
                            className="mb-3"
                            id="description"
                            name="description"
                            rows={5}
                            placeholder="License Description"
                            value={formik.values.description}
                            onChange={formik.handleChange}
                            invalid={
                              formik.touched.description &&
                              formik.errors.description
                                ? true
                                : false
                            }
                          />
                        </div>
                      </Col>
                    </Row>

                    <div className="d-flex flex-wrap gap-2">
                      <Button
                        type="submit"
                        color="primary"
                        disabled={loading}
                        onClick={() => {
                          console.log("=== CREATE LICENSE BUTTON CLICKED ===");
                          console.log("Button clicked! Form state:", {
                            values: formik.values,
                            errors: formik.errors,
                            isValid: formik.isValid,
                            dirty: formik.dirty,
                            touched: formik.touched,
                          });
                        }}
                      >
                        {loading ? "Creating..." : "Create License"}
                      </Button>
                      <Button
                        type="button"
                        color="secondary"
                        onClick={() => formik.resetForm()}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </Form>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
      <ToastContainer />
    </React.Fragment>
  );
};

export default CreateLicense;
