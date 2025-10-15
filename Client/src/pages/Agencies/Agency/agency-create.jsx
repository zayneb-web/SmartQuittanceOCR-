import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  CardBody,
  Col,
  Container,
  Form,
  FormFeedback,
  Input,
  Label,
  Row,
} from "reactstrap";
import { useDispatch, useSelector } from "react-redux";
import { createSelector } from "reselect";

// Import React Toastify
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

//Import Breadcrumb
import Breadcrumbs from "../../../components/Common/Breadcrumb";

import * as Yup from "yup";
import { useFormik } from "formik";
import { addNewAgency } from "../../../store/agencies/actions";
import { fetchCompanies } from "../../../store/companies/actions";

const AgencyCreate = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const CompaniesProperties = createSelector(
    (state) => state.companies,
    (companiesReducer) => ({
      companies: companiesReducer.companies,
      companiesLoading: companiesReducer.loading,
      companiesError: companiesReducer.error,
    })
  );

  const { companies } = useSelector(CompaniesProperties);

  useEffect(() => {
    dispatch(fetchCompanies());
  }, [dispatch]);

  document.title = "Create New Agency";

  // validation
  const validation = useFormik({
    initialValues: {
      name: "",
      code: "",
      address: {
        street: "",
        city: "",
        state: "",
        country: "",
        zipCode: "",
      },
      contact: {
        email: "",
        phone: "",
      },
      status: "ACTIVE",
      company: "",
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Please Enter Agency Name"),
      code: Yup.string().required("Please Enter Agency Code"),
      address: Yup.object().shape({
        street: Yup.string().required("Please Enter Street"),
        city: Yup.string().required("Please Enter City"),
        state: Yup.string().required("Please Enter State"),
        country: Yup.string().required("Please Enter Country"),
        zipCode: Yup.string().required("Please Enter Zip Code"),
      }),
      contact: Yup.object().shape({
        email: Yup.string().email().required("Please Enter Valid Email"),
        phone: Yup.string().required("Please Enter Phone Number"),
      }),
      status: Yup.string().required("Please Enter Status"),
      company: Yup.string().required("Please Select a Company"),
    }),
    onSubmit: async (values) => {
      try {
        await dispatch(addNewAgency(values));
        toast.success("Agency added successfully!");
        navigate("/agencies"); // Navigate back to agency list after success
      } catch (error) {
        toast.error(error.response?.data?.message || "An error occurred");
      }
    },
  });

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumbs */}
          <Breadcrumbs title="Agencies" breadcrumbItem="Create New Agency" />

          <Form
            id="createagency-form"
            onSubmit={(e) => {
              e.preventDefault();
              validation.handleSubmit();
              return false;
            }}
          >
            <Row>
              {/* Left Column */}
              <Col lg={8}>
                {/* Agency Info and Contact Card */}
                <Card>
                  <CardBody>
                    <h5 className="card-title mb-3">Agency Information</h5>
                    <div className="mb-3">
                      <Label className="form-label">Agency Name</Label>
                      <Input
                        name="name"
                        type="text"
                        placeholder="Enter Agency Name"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.name || ""}
                        invalid={
                          validation.touched.name && validation.errors.name
                            ? true
                            : false
                        }
                      />
                      {validation.touched.name && validation.errors.name ? (
                        <FormFeedback type="invalid">
                          {validation.errors.name}
                        </FormFeedback>
                      ) : null}
                    </div>

                    <div className="mb-3">
                      <Label className="form-label">Agency Code</Label>
                      <Input
                        name="code"
                        type="text"
                        placeholder="Enter Agency Code"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.code || ""}
                        invalid={
                          validation.touched.code && validation.errors.code
                            ? true
                            : false
                        }
                      />
                      {validation.touched.code && validation.errors.code ? (
                        <FormFeedback type="invalid">
                          {validation.errors.code}
                        </FormFeedback>
                      ) : null}
                    </div>

                    <div className="mb-3">
                      <Label className="form-label">Company</Label>
                      <Input
                        name="company"
                        type="select"
                        className="form-select"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.company || ""}
                        invalid={
                          validation.touched.company &&
                          validation.errors.company
                            ? true
                            : false
                        }
                      >
                        <option value="">Select Company</option>
                        {companies &&
                          companies.map((company) => (
                            <option key={company._id} value={company._id}>
                              {company.nom}
                            </option>
                          ))}
                      </Input>
                      {validation.touched.company &&
                      validation.errors.company ? (
                        <FormFeedback type="invalid">
                          {validation.errors.company}
                        </FormFeedback>
                      ) : null}
                    </div>

                    <h5 className="card-title mt-4 mb-3">
                      Contact Information
                    </h5>
                    <div className="mb-3">
                      <Label className="form-label">Email</Label>
                      <Input
                        name="contact.email"
                        type="email"
                        placeholder="Enter Email"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.contact.email || ""}
                        invalid={
                          validation.touched.contact?.email &&
                          validation.errors.contact?.email
                            ? true
                            : false
                        }
                      />
                      {validation.touched.contact?.email &&
                      validation.errors.contact?.email ? (
                        <FormFeedback type="invalid">
                          {validation.errors.contact.email}
                        </FormFeedback>
                      ) : null}
                    </div>

                    <div className="mb-3">
                      <Label className="form-label">Phone</Label>
                      <Input
                        name="contact.phone"
                        type="text"
                        placeholder="Enter Phone Number"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.contact.phone || ""}
                        invalid={
                          validation.touched.contact?.phone &&
                          validation.errors.contact?.phone
                            ? true
                            : false
                        }
                      />
                      {validation.touched.contact?.phone &&
                      validation.errors.contact?.phone ? (
                        <FormFeedback type="invalid">
                          {validation.errors.contact.phone}
                        </FormFeedback>
                      ) : null}
                    </div>

                    {/* Status Field moved here */}
                    <h5 className="card-title mt-4 mb-3">Status</h5>
                    <div className="mb-3">
                      <Input
                        name="status"
                        type="select"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.status || ""}
                        invalid={
                          validation.touched.status && validation.errors.status
                            ? true
                            : false
                        }
                      >
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                        <option value="PENDING">Pending</option>
                      </Input>
                      {validation.touched.status && validation.errors.status ? (
                        <FormFeedback type="invalid">
                          {validation.errors.status}
                        </FormFeedback>
                      ) : null}
                    </div>
                  </CardBody>
                </Card>
              </Col>

              {/* Right Column */}
              <Col lg={4}>
                {/* Address Card */}
                <Card>
                  <CardBody>
                    <h5 className="card-title mb-3">Address</h5>
                    <div className="mb-3">
                      <Label className="form-label">Street</Label>
                      <Input
                        name="address.street"
                        type="text"
                        placeholder="Enter Street"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.address.street || ""}
                        invalid={
                          validation.touched.address?.street &&
                          validation.errors.address?.street
                            ? true
                            : false
                        }
                      />
                      {validation.touched.address?.street &&
                      validation.errors.address?.street ? (
                        <FormFeedback type="invalid">
                          {validation.errors.address.street}
                        </FormFeedback>
                      ) : null}
                    </div>

                    <div className="mb-3">
                      <Label className="form-label">City</Label>
                      <Input
                        name="address.city"
                        type="text"
                        placeholder="Enter City"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.address.city || ""}
                        invalid={
                          validation.touched.address?.city &&
                          validation.errors.address?.city
                            ? true
                            : false
                        }
                      />
                      {validation.touched.address?.city &&
                      validation.errors.address?.city ? (
                        <FormFeedback type="invalid">
                          {validation.errors.address.city}
                        </FormFeedback>
                      ) : null}
                    </div>

                    <div className="mb-3">
                      <Label className="form-label">State</Label>
                      <Input
                        name="address.state"
                        type="text"
                        placeholder="Enter State"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.address.state || ""}
                        invalid={
                          validation.touched.address?.state &&
                          validation.errors.address?.state
                            ? true
                            : false
                        }
                      />
                      {validation.touched.address?.state &&
                      validation.errors.address?.state ? (
                        <FormFeedback type="invalid">
                          {validation.errors.address.state}
                        </FormFeedback>
                      ) : null}
                    </div>

                    <div className="mb-3">
                      <Label className="form-label">Country</Label>
                      <Input
                        name="address.country"
                        type="text"
                        placeholder="Enter Country"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.address.country || ""}
                        invalid={
                          validation.touched.address?.country &&
                          validation.errors.address?.country
                            ? true
                            : false
                        }
                      />
                      {validation.touched.address?.country &&
                      validation.errors.address?.country ? (
                        <FormFeedback type="invalid">
                          {validation.errors.address.country}
                        </FormFeedback>
                      ) : null}
                    </div>

                    <div className="mb-3">
                      <Label className="form-label">Zip Code</Label>
                      <Input
                        name="address.zipCode"
                        type="text"
                        placeholder="Enter Zip Code"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.address.zipCode || ""}
                        invalid={
                          validation.touched.address?.zipCode &&
                          validation.errors.address?.zipCode
                            ? true
                            : false
                        }
                      />
                      {validation.touched.address?.zipCode &&
                      validation.errors.address?.zipCode ? (
                        <FormFeedback type="invalid">
                          {validation.errors.address.zipCode}
                        </FormFeedback>
                      ) : null}
                    </div>
                  </CardBody>
                </Card>
              </Col>
              <Col lg={8}>
                <div className="text-end mb-4">
                  <Button type="submit" color="primary">
                    Create Agency
                  </Button>
                </div>
              </Col>
            </Row>
          </Form>
        </Container>
      </div>
      {/* React Toastify Container */}
      <ToastContainer />
    </React.Fragment>
  );
};

export default AgencyCreate;
