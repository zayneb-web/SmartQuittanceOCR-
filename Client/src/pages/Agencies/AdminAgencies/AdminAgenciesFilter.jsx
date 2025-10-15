import React, { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  Col,
  Collapse,
  Row,
  Form,
  Label,
  Input,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  FormFeedback,
} from "reactstrap";
import "flatpickr/dist/themes/material_blue.css";
import FlatPickr from "react-flatpickr";
import { addAdminAgency, handleFileUpload } from "../../../api/management";
import * as Yup from "yup";
import { useFormik } from "formik";
import PropTypes from "prop-types";
import { useSelector, useDispatch } from "react-redux";
import { fetchAgencies } from "../../../store/agencies/actions";
import welcomeEmailService from "../../../services/welcomeEmailService";
import { toast } from "react-toastify";

const AdminAgenciesFilter = ({
  jobData,
  setJobGrid,
  agencies: propAgencies = [],
  onAddSuccess,
}) => {
  const dispatch = useDispatch();
  const reduxAgencies = useSelector((state) => state.agencies.agencies);
  const [selectDate, setSelectDate] = useState();
  const [isOpen, setIsOpen] = useState(false);
  const [modal, setModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [passwordShow, setPasswordShow] = useState(false);
  const toggle = () => setIsOpen(!isOpen);

  useEffect(() => {
    // Only fetch agencies if we don't have them from props
    if (propAgencies.length === 0) {
      dispatch(fetchAgencies());
    }
  }, [dispatch, propAgencies.length]);

  // Formik pour le formulaire d'ajout
  const validation = useFormik({
    initialValues: {
      fullName: "",
      email: "",
      password: "",
      phoneNumber: "",
      agencyId: "",
      photo: "",
      gender: "",
    },
    validationSchema: Yup.object({
      fullName: Yup.string().required("Required"),
      email: Yup.string().email("Invalid email").required("Required"),
      password: Yup.string().min(6, "Min 6 chars").required("Required"),
      phoneNumber: Yup.string().required("Required"),
      agencyId: Yup.string().required("Please select an agency"),
      photo: Yup.string().required("Required"),
      gender: Yup.string(),
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        console.log("Values sent to API:", values);
        await addAdminAgency(values);

        // Send welcome email to the new admin agency
        try {
          await welcomeEmailService.sendWelcomeEmail(values, "adminAgency");
          console.log("Welcome email sent successfully to:", values.email);
        } catch (emailError) {
          console.error("Error sending welcome email:", emailError);
          // Don't throw error here to avoid breaking the user creation flow
        }

        setModal(false);
        resetForm();
        setSelectedImage(null);

        // Show success message instead of reloading
        toast.success("Admin Agency added successfully!");

        // Trigger a callback to refresh the parent component if provided
        if (onAddSuccess) {
          onAddSuccess();
        }
      } catch (err) {
        console.error("Error details:", err.response?.data);
        alert(
          err.response?.data?.message ||
            "Une erreur est survenue lors de l'ajout de l'admin agency"
        );
      }
    },
  });

  // Unified search for name, email, phone
  const handleSearch = (ele) => {
    let search = ele.target.value.toLowerCase();
    filterData(search, selectDate);
  };

  const handleDateChange = (date) => {
    setSelectDate(date);
    filterData();
  };

  // Filtering logic
  const filterData = (search, date) => {
    let filtered = jobData;
    if (search) {
      filtered = filtered.filter(
        (data) =>
          (data.fullName && data.fullName.toLowerCase().includes(search)) ||
          (data.email && data.email.toLowerCase().includes(search)) ||
          (data.phoneNumber && data.phoneNumber.toLowerCase().includes(search))
      );
    }

    if (date && date.length > 0) {
      const selected = new Date(date[0]);
      filtered = filtered.filter((data) => {
        const created = new Date(data.createdAt);
        return (
          created.getFullYear() === selected.getFullYear() &&
          created.getMonth() === selected.getMonth() &&
          created.getDate() === selected.getDate()
        );
      });
    }
    setJobGrid(filtered);
  };

  return (
    <React.Fragment>
      <Row>
        <Col lg={16}>
          <Card className="job-filter flex-grow-1">
            <CardBody>
              <Form>
                <Row className="g-3 align-items-center">
                  <Col xxl={3} lg={6}>
                    <div className="position-relative">
                      <Input
                        type="text"
                        className="form-control"
                        id="searchAdminAgency"
                        placeholder="Search by name, email, phone"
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

                  <Col
                    xxl={7}
                    lg={12}
                    className="d-flex gap-2 justify-content-end"
                  >
                    <Button
                      type="button"
                      color="primary"
                      className="h-100 px-3"
                      onClick={() => {
                        setSelectDate();
                        document.getElementById("searchAdminAgency").value = "";
                        setJobGrid(jobData);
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
                      Add Admin Agency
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
                                  setJobGrid(jobData);
                                } else {
                                  setJobGrid(
                                    jobData?.filter((data) =>
                                      value === "active"
                                        ? data.isActive
                                        : !data.isActive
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
        </Col>
      </Row>

      {/* Modal d'ajout */}
      <Modal isOpen={modal} toggle={() => setModal(!modal)}>
        <ModalHeader toggle={() => setModal(!modal)}>
          Add Admin Agency
        </ModalHeader>
        <ModalBody>
          <Form onSubmit={validation.handleSubmit}>
            <div className="mb-3">
              <Label>Full Name</Label>
              <Input
                name="fullName"
                value={validation.values.fullName}
                onChange={validation.handleChange}
                invalid={
                  !!validation.errors.fullName && validation.touched.fullName
                }
              />
              <FormFeedback>{validation.errors.fullName}</FormFeedback>
            </div>
            <div className="mb-3">
              <Label>Email</Label>
              <Input
                name="email"
                value={validation.values.email}
                onChange={validation.handleChange}
                invalid={!!validation.errors.email && validation.touched.email}
              />
              <FormFeedback>{validation.errors.email}</FormFeedback>
            </div>
            <div className="mb-3">
              <Label>Password</Label>
              <div className="position-relative">
                <Input
                  name="password"
                  type={passwordShow ? "text" : "password"}
                  value={validation.values.password}
                  onChange={validation.handleChange}
                  invalid={
                    !!validation.errors.password && validation.touched.password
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
              <FormFeedback>{validation.errors.password}</FormFeedback>
            </div>
            <div className="mb-3">
              <Label>Phone Number</Label>
              <Input
                name="phoneNumber"
                value={validation.values.phoneNumber}
                onChange={validation.handleChange}
                invalid={
                  !!validation.errors.phoneNumber &&
                  validation.touched.phoneNumber
                }
              />
              <FormFeedback>{validation.errors.phoneNumber}</FormFeedback>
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
              <Label>Agency</Label>
              <Input
                type="select"
                name="agencyId"
                value={validation.values.agencyId}
                onChange={validation.handleChange}
                invalid={
                  !!validation.errors.agencyId && validation.touched.agencyId
                }
              >
                <option value="">Select Agency</option>
                {(propAgencies.length > 0 ? propAgencies : reduxAgencies) &&
                (propAgencies.length > 0 ? propAgencies : reduxAgencies)
                  .length > 0 ? (
                  (propAgencies.length > 0 ? propAgencies : reduxAgencies).map(
                    (a) => (
                      <option key={a._id} value={a._id}>
                        {a.name}
                      </option>
                    )
                  )
                ) : (
                  <option value="" disabled>
                    No agencies available
                  </option>
                )}
              </Input>
              <FormFeedback>{validation.errors.agencyId}</FormFeedback>
            </div>
            <div className="mb-3">
              <Label>Photo</Label>
              <Input
                type="file"
                name="photo"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files[0];
                  if (file) {
                    try {
                      const url = await handleFileUpload(file, "image");
                      setSelectedImage(url);
                      validation.setFieldValue("photo", url);
                    } catch (err) {
                      console.error("Image upload failed:", err);
                      alert("Image upload failed");
                      setSelectedImage(null);
                      validation.setFieldValue("photo", "");
                    }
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
              <Button color="success" type="submit">
                Save
              </Button>
            </div>
          </Form>
        </ModalBody>
      </Modal>
    </React.Fragment>
  );
};

AdminAgenciesFilter.propTypes = {
  jobData: PropTypes.array.isRequired,
  setJobData: PropTypes.func.isRequired,
  setJobGrid: PropTypes.func.isRequired,
  agencies: PropTypes.array,
  onAddSuccess: PropTypes.func,
};

export default AdminAgenciesFilter;
