import React, { useState } from "react";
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
  FormGroup,
} from "reactstrap";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { handleFileUpload } from "../../api/management";

//Import Breadcrumb
import Breadcrumbs from "../../components/Common/Breadcrumb";

//Import Flatepicker
import "flatpickr/dist/themes/material_blue.css";
import Flatpickr from "react-flatpickr";

import * as Yup from "yup";
import { useFormik } from "formik";
import moment from "moment";
import { createCompany } from "../../store/companies/actions";

const CompaniesCreate = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  document.title = "Create New Company";
  const [selectedImage, setSelectedImage] = useState(null);

  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      try {
        const url = await handleFileUpload(file, "image");
        setSelectedImage(url);
        validation.setFieldValue("logo", url);
      } catch (err) {
        console.error("Image upload failed:", err);
      }
    }
  };

  // validation
  const validation = useFormik({
    initialValues: {
      nom: "",
      email: "",
      telephone: "",
      statut: "actif",
      logo: "",
      startdate: moment().format("DD MMMM ,YYYY"),
      address: {
        street: "",
        city: "",
        state: "",
        country: "",
        zipCode: "",
      },
    },
    validationSchema: Yup.object({
      nom: Yup.string().required("Le nom est requis"),
      email: Yup.string()
        .email("Email invalide")
        .required("L'email est requis"),
      telephone: Yup.string().required("Le téléphone est requis"),
      statut: Yup.string().required("Le statut est requis"),
      address: Yup.object().shape({
        street: Yup.string().required("La rue est requise"),
        city: Yup.string().required("La ville est requise"),
        state: Yup.string(),
        country: Yup.string().required("Le pays est requis"),
        zipCode: Yup.string().required("Le code postal est requis"),
      }),
    }),
    onSubmit: async (values) => {
      try {
        await dispatch(createCompany(values));
        toast.success("Company created successfully");
        navigate("/companies-list");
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
          <Breadcrumbs title="Companies" breadcrumbItem="Create New" />

          <Form
            id="createcompany-form"
            onSubmit={(e) => {
              e.preventDefault();
              validation.handleSubmit();
              return false;
            }}
          >
            <Row>
              <Col lg={8}>
                <Card>
                  <CardBody>
                    <input
                      type="hidden"
                      className="form-control"
                      id="formAction"
                      name="formAction"
                      defaultValue="add"
                    />
                    <input
                      type="hidden"
                      className="form-control"
                      id="company-id-input"
                    />
                    <div className="mb-3">
                      <Label htmlFor="nom">Company Name</Label>
                      <Input
                        id="nom"
                        name="nom"
                        type="text"
                        className="form-control"
                        placeholder="Enter the company name"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.nom || ""}
                        invalid={
                          validation.touched.nom && validation.errors.nom
                            ? true
                            : false
                        }
                      />
                      {validation.touched.nom && validation.errors.nom ? (
                        <FormFeedback type="invalid">
                          {validation.errors.nom}
                        </FormFeedback>
                      ) : null}
                    </div>
                    <div className="mb-3">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        className="form-control"
                        placeholder="Enter the email"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.email || ""}
                        invalid={
                          validation.touched.email && validation.errors.email
                            ? true
                            : false
                        }
                      />
                      {validation.touched.email && validation.errors.email ? (
                        <FormFeedback type="invalid">
                          {validation.errors.email}
                        </FormFeedback>
                      ) : null}
                    </div>
                    <div className="mb-3">
                      <Label htmlFor="telephone">Téléphone</Label>
                      <Input
                        id="telephone"
                        name="telephone"
                        type="text"
                        className="form-control"
                        placeholder="Enter the phone number"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.telephone || ""}
                        invalid={
                          validation.touched.telephone &&
                          validation.errors.telephone
                            ? true
                            : false
                        }
                      />
                      {validation.touched.telephone &&
                      validation.errors.telephone ? (
                        <FormFeedback type="invalid">
                          {validation.errors.telephone}
                        </FormFeedback>
                      ) : null}
                    </div>
                    <div className="mb-3">
                      <Label htmlFor="statut">Statut</Label>
                      <Input
                        id="statut"
                        name="statut"
                        type="select"
                        className="form-select"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.statut || ""}
                        invalid={
                          validation.touched.statut && validation.errors.statut
                            ? true
                            : false
                        }
                      >
                        <option value="actif">Actif</option>
                        <option value="inactif">Inactif</option>
                      </Input>
                      {validation.touched.statut && validation.errors.statut ? (
                        <FormFeedback type="invalid">
                          {validation.errors.statut}
                        </FormFeedback>
                      ) : null}
                    </div>
                    <div className="mb-3">
                      <Label htmlFor="logo">Logo</Label>
                      <Input
                        id="logo"
                        name="logo"
                        type="file"
                        className="form-control"
                        onChange={handleImageChange}
                        accept="image/*"
                      />
                      {selectedImage && (
                        <div className="mt-2">
                          <img
                            src={selectedImage}
                            alt="Logo preview"
                            className="img-thumbnail"
                            style={{ maxWidth: "200px" }}
                          />
                        </div>
                      )}
                    </div>
                    <FormGroup>
                      <Label for="address.street">Street</Label>
                      <Input
                        id="address.street"
                        name="address.street"
                        value={validation.values.address?.street || ""}
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        invalid={
                          validation.touched.address?.street &&
                          !!validation.errors.address?.street
                        }
                      />
                      <FormFeedback>
                        {validation.errors.address?.street}
                      </FormFeedback>
                    </FormGroup>

                    <FormGroup>
                      <Label for="address.city">City</Label>
                      <Input
                        id="address.city"
                        name="address.city"
                        value={validation.values.address?.city || ""}
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        invalid={
                          validation.touched.address?.city &&
                          !!validation.errors.address?.city
                        }
                      />
                      <FormFeedback>
                        {validation.errors.address?.city}
                      </FormFeedback>
                    </FormGroup>

                    <FormGroup>
                      <Label for="address.state">State</Label>
                      <Input
                        id="address.state"
                        name="address.state"
                        value={validation.values.address?.state || ""}
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        invalid={
                          validation.touched.address?.state &&
                          !!validation.errors.address?.state
                        }
                      />
                      <FormFeedback>
                        {validation.errors.address?.state}
                      </FormFeedback>
                    </FormGroup>

                    <FormGroup>
                      <Label for="address.country">Country</Label>
                      <Input
                        id="address.country"
                        name="address.country"
                        value={validation.values.address?.country || ""}
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        invalid={
                          validation.touched.address?.country &&
                          !!validation.errors.address?.country
                        }
                      />
                      <FormFeedback>
                        {validation.errors.address?.country}
                      </FormFeedback>
                    </FormGroup>

                    <FormGroup>
                      <Label for="address.zipCode">Zip Code</Label>
                      <Input
                        id="address.zipCode"
                        name="address.zipCode"
                        value={validation.values.address?.zipCode || ""}
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        invalid={
                          validation.touched.address?.zipCode &&
                          !!validation.errors.address?.zipCode
                        }
                      />
                      <FormFeedback>
                        {validation.errors.address?.zipCode}
                      </FormFeedback>
                    </FormGroup>
                  </CardBody>
                </Card>
              </Col>
              <Col lg={4}>
                <Card>
                  <CardBody>
                    <h5 className="card-title mb-3">Publish</h5>
                    <div className="mb-3">
                      <Label htmlFor="entreprise-status-input">Status</Label>
                      <select
                        className="form-select pageSize"
                        id="entreprise-status-input"
                      >
                        <option value="Completed">Completed</option>
                        <option value="Inprogress">Inprogress</option>
                        <option value="Delay">Delay</option>
                      </select>
                      <div className="invalid-feedback">
                        Please select entreprise status.
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="entreprise-visibility-input">
                        Visibility
                      </Label>
                      <select
                        className="form-select pageSize"
                        id="entreprise-visibility-input"
                      >
                        <option value="Private">Private</option>
                        <option value="Public">Public</option>
                        <option value="Team">Team</option>
                      </select>
                    </div>
                  </CardBody>
                </Card>

                <Card>
                  <CardBody>
                    <h5 className="card-title mb-3">Due Date</h5>
                    <Flatpickr
                      className="form-control d-block"
                      id="orderdate"
                      name="startdate"
                      placeholder="Select date"
                      options={{
                        mode: "single",
                        dateFormat: "d M, Y",
                        defaultDate: new Date(),
                      }}
                      onChange={(customerdate) =>
                        validation.setFieldValue(
                          "startdate",
                          moment(customerdate[0]).format("DD MMMM ,YYYY")
                        )
                      }
                      value={validation.values.startdate || ""}
                    />
                    {validation.errors.startdate &&
                    validation.touched.startdate ? (
                      <FormFeedback type="invalid" className="d-block">
                        {validation.errors.startdate}
                      </FormFeedback>
                    ) : null}
                  </CardBody>
                </Card>
              </Col>
              <Col lg={8}>
                <div className="text-end mb-4">
                  <Button type="submit" color="primary">
                    Create Entreprise
                  </Button>
                </div>
              </Col>
            </Row>
          </Form>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default CompaniesCreate;
