import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Card,
  CardBody,
  Label,
  Input,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  Form,
  FormFeedback,
  Collapse,
} from "reactstrap";
import { addCompanyManager, handleFileUpload } from "../../../api/management";
import * as Yup from "yup";
import { useFormik } from "formik";
import PropTypes from "prop-types";
import "flatpickr/dist/themes/material_blue.css";
import FlatPickr from "react-flatpickr";
import { useSelector, useDispatch } from "react-redux";
import { fetchCompanies } from "../../../store/companies/actions";
import welcomeEmailService from "../../../services/welcomeEmailService";
import { toast } from "react-toastify";

const CompanyManagersFilter = ({
  companyManagers,
  setCompanyManagers,
  onAddSuccess,
}) => {
  const [modal, setModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [passwordShow, setPasswordShow] = useState(false);
  const dispatch = useDispatch();
  const companies = useSelector((state) => state.companies.companies);
  const [selectDate, setSelectDate] = useState();
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen(!isOpen);
  const toggleModal = () => setModal(!modal);

  useEffect(() => {
    dispatch(fetchCompanies());
  }, [dispatch]);

  // Handle search functionality
  const handleSearch = (e) => {
    const search = e.target.value.toLowerCase();
    filterData(search, selectDate);
  };

  const handleDateChange = (date) => {
    setSelectDate(date);
    filterData();
  };

  // Filtering logic
  const filterData = (search, date) => {
    let filtered = companyManagers;
    if (search) {
      filtered = filtered.filter(
        (manager) =>
          (manager.fullName &&
            manager.fullName.toLowerCase().includes(search)) ||
          (manager.email && manager.email.toLowerCase().includes(search)) ||
          (manager.phoneNumber &&
            manager.phoneNumber.toLowerCase().includes(search))
      );
    }

    if (date && date.length > 0) {
      const selected = new Date(date[0]);
      filtered = filtered.filter((manager) => {
        const created = new Date(manager.createdAt);
        return (
          created.getFullYear() === selected.getFullYear() &&
          created.getMonth() === selected.getMonth() &&
          created.getDate() === selected.getDate()
        );
      });
    }
    setCompanyManagers(filtered);
  };
  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      companyId: "",
      photo: null,
      password: "",
      gender: "",
    },
    validationSchema: Yup.object({
      fullName: Yup.string().required("Full name is required"),
      email: Yup.string().email().required("Email is required"),
      phoneNumber: Yup.string().required("Phone number is required"),
      companyId: Yup.string().required("Company is required"),
      password: Yup.string().required("Password is required"),
      gender: Yup.string().required("Gender is required"),
      photo: Yup.mixed().required("Photo is required"),
    }),
    onSubmit: async (values, formikBag) => {
      try {
        await handleAddManager(values);
        setModal(false);
        formikBag.resetForm();
        setSelectedImage(null);
        if (onAddSuccess) {
          onAddSuccess();
        }
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
  });

  const handleAddManager = async (values) => {
    let photoUrl = values.photo;

    if (values.photo && values.photo instanceof File) {
      photoUrl = await handleFileUpload(values.photo, "image");
    }

    const managerData = {
      fullName: values.fullName,
      email: values.email,
      password: values.password,
      phoneNumber: values.phoneNumber,
      companyId: values.companyId,
      gender: values.gender,
      photo: photoUrl,
    };

    try {
      const response = await addCompanyManager(managerData);
      console.log("Manager added successfully:", response);

      // Send welcome email to the new manager
      try {
        await welcomeEmailService.sendWelcomeEmail(
          managerData,
          "companyManager"
        );
        console.log("Welcome email sent successfully to:", managerData.email);
      } catch (emailError) {
        console.error("Error sending welcome email:", emailError);
        // Don't throw error here to avoid breaking the user creation flow
      }

      return response.data;
    } catch (error) {
      console.error(
        "Error creating company manager:",
        error.response?.data || error.message
      );

      // Don't logout on authentication errors, just show error message
      if (error.response?.status === 401) {
        toast.error("Authentication error. Please check your session.");
      } else {
        toast.error(error.response?.data?.message || "Error creating manager");
      }

      throw error;
    }
  };

  return (
    <React.Fragment>
      <Card>
        <CardBody>
          <Form>
            <Row className="g-3 align-items-center">
              <Col xxl={3} lg={6}>
                <div className="position-relative">
                  <Input
                    type="text"
                    className="form-control"
                    id="searchCompanyManager"
                    placeholder="Search by full name, email, phone"
                    onChange={handleSearch}
                  />
                </div>
              </Col>
              <Col xxl={2} lg={3}>
                <div className="position-relative">
                  <FlatPickr
                    className="form-control"
                    placeholder="Select time"
                    options={{ dateFormat: "d M,Y" }}
                    value={selectDate}
                    onChange={handleDateChange}
                  />
                </div>
              </Col>

              <Col xxl={7} lg={12} className="d-flex gap-2 justify-content-end">
                <Button
                  type="button"
                  color="primary"
                  className="h-100 px-3"
                  onClick={() => {
                    setSelectDate();
                    document.getElementById("searchCompanyManager").value = "";
                    setCompanyManagers(companyManagers);
                  }}
                >
                  <i className="bx bx-search-alt align-middle"></i> Reset
                </Button>
                <Button
                  type="button"
                  color="secondary"
                  className="h-100 px-3"
                  onClick={toggle}
                >
                  <i className="bx bx-filter-alt align-middle"></i> Advance
                </Button>
                <Button
                  color="primary"
                  className="btn btn-primary waves-effect waves-light h-100 px-3 ms-auto"
                  onClick={() => setModal(true)}
                >
                  Add New Manager
                </Button>
              </Col>

              <Collapse isOpen={isOpen} id="collapseExample">
                <div>
                  <Row className="g-3">
                    <Col xxl={4} lg={6}>
                      <div>
                        <Label
                          htmlFor="status"
                          className="form-label fw-semibold"
                        >
                          Status
                        </Label>
                        <Input
                          type="select"
                          id="status"
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === "") {
                              setCompanyManagers(companyManagers);
                            } else {
                              setCompanyManagers(
                                companyManagers?.filter((manager) =>
                                  value === "active"
                                    ? manager.isActive
                                    : !manager.isActive
                                )
                              );
                            }
                          }}
                        >
                          <option value="">All</option>
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </Input>
                      </div>
                    </Col>
                  </Row>
                </div>
              </Collapse>
            </Row>
          </Form>
        </CardBody>
      </Card>

      <Modal isOpen={modal} toggle={toggleModal} centered>
        <ModalHeader toggle={toggleModal}>Add New Manager</ModalHeader>
        <ModalBody>
          <Form
            className="form-horizontal"
            onSubmit={(e) => {
              e.preventDefault();
              validation.handleSubmit();
            }}
          >
            <div className="mb-3">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                name="fullName"
                type="text"
                className="form-control"
                placeholder="Enter full name"
                onChange={validation.handleChange}
                onBlur={validation.handleBlur}
                value={validation.values.fullName || ""}
                invalid={
                  validation.touched.fullName && validation.errors.fullName
                    ? true
                    : false
                }
              />
              {validation.touched.fullName && validation.errors.fullName ? (
                <FormFeedback type="invalid">
                  {validation.errors.fullName}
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
                placeholder="Enter email"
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
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                name="phoneNumber"
                type="text"
                className="form-control"
                placeholder="Enter phone number"
                onChange={validation.handleChange}
                onBlur={validation.handleBlur}
                value={validation.values.phoneNumber || ""}
                invalid={
                  validation.touched.phoneNumber &&
                  validation.errors.phoneNumber
                    ? true
                    : false
                }
              />
              {validation.touched.phoneNumber &&
              validation.errors.phoneNumber ? (
                <FormFeedback type="invalid">
                  {validation.errors.phoneNumber}
                </FormFeedback>
              ) : null}
            </div>

            <div className="mb-3">
              <Label htmlFor="password">Password</Label>
              <div className="position-relative">
                <Input
                  id="password"
                  name="password"
                  type={passwordShow ? "text" : "password"}
                  className="form-control"
                  placeholder="Enter password"
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  value={validation.values.password || ""}
                  invalid={
                    validation.touched.password && validation.errors.password
                      ? true
                      : false
                  }
                />
                <button
                  onClick={() => setPasswordShow(!passwordShow)}
                  className="btn position-absolute"
                  type="button"
                  style={{
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "transparent",
                    border: "none",
                    color: "#6c757d",
                    zIndex: 10,
                  }}
                >
                  <i className="mdi mdi-eye-outline"></i>
                </button>
              </div>
              {validation.touched.password && validation.errors.password ? (
                <FormFeedback type="invalid">
                  {validation.errors.password}
                </FormFeedback>
              ) : null}
            </div>

            <div className="mb-3">
              <Label>Gender</Label>
              <Input
                type="select"
                name="gender"
                value={validation.values.gender}
                onChange={validation.handleChange}
                invalid={
                  !!validation.errors.gender && validation.touched.gender
                }
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </Input>
              <FormFeedback>{validation.errors.gender}</FormFeedback>
            </div>

            <div className="mb-3">
              <Label>Company</Label>
              <Input
                type="select"
                name="companyId"
                value={validation.values.companyId}
                onChange={validation.handleChange}
                onBlur={validation.handleBlur}
                invalid={
                  !!validation.errors.companyId && validation.touched.companyId
                }
              >
                <option value="">Select Company</option>
                {companies && companies.length > 0 ? (
                  companies.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.nom}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>
                    No companies available
                  </option>
                )}
              </Input>
              <FormFeedback>{validation.errors.companyId}</FormFeedback>
            </div>

            <div className="mb-3">
              <Label>Photo</Label>
              <Input
                type="file"
                name="photo"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setSelectedImage(reader.result);
                    };
                    reader.readAsDataURL(file);
                    validation.setFieldValue("photo", file);
                  } else {
                    setSelectedImage(null);
                    validation.setFieldValue("photo", null);
                  }
                }}
                invalid={!!validation.errors.photo && validation.touched.photo}
              />
              {selectedImage && (
                <div className="mt-2">
                  <img
                    src={selectedImage}
                    alt="Photo preview"
                    className="img-thumbnail"
                    style={{ maxWidth: "200px" }}
                  />
                </div>
              )}
              <FormFeedback>{validation.errors.photo}</FormFeedback>
            </div>

            <div className="text-end">
              <Button type="submit" color="primary">
                Add Manager
              </Button>
            </div>
          </Form>
        </ModalBody>
      </Modal>
    </React.Fragment>
  );
};

CompanyManagersFilter.propTypes = {
  companyManagers: PropTypes.array.isRequired,
  setCompanyManagers: PropTypes.func.isRequired,
  onAddSuccess: PropTypes.func,
};

export default CompanyManagersFilter;
