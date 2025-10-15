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
import { addAgent, handleFileUpload } from "../../../api/management";
import * as Yup from "yup";
import { useFormik } from "formik";
import PropTypes from "prop-types";
import { useSelector, useDispatch } from "react-redux";
import { fetchAgencies } from "../../../store/agencies/actions";
import welcomeEmailService from "../../../services/welcomeEmailService";
import { toast } from "react-toastify";

const AgentsFilter = ({ agentsData, setAgentsGrid, onAddSuccess }) => {
  const dispatch = useDispatch();
  const agencies = useSelector((state) => state.agencies.agencies);
  const [selectDate, setSelectDate] = useState();
  const [isOpen, setIsOpen] = useState(false);
  const [modal, setModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const toggle = () => setIsOpen(!isOpen);

  useEffect(() => {
    dispatch(fetchAgencies());
  }, [dispatch]);

  // Get unique agencies for filter dropdown
  const uniqueAgencies = [
    ...new Set(
      agentsData
        .map((agent) => (agent.agency ? agent.agency.name : null))
        .filter((name) => name !== null)
    ),
  ];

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
        await addAgent(values);

        // Send welcome email to the new agent
        try {
          await welcomeEmailService.sendWelcomeEmail(values, "agent");
          console.log("Welcome email sent successfully to:", values.email);
        } catch (emailError) {
          console.error("Error sending welcome email:", emailError);
          // Don't throw error here to avoid breaking the user creation flow
        }

        setModal(false);
        resetForm();
        setSelectedImage(null);

        // Show success message instead of reloading
        toast.success("Agent added successfully!");

        // Trigger a callback to refresh the parent component if provided
        if (onAddSuccess) {
          onAddSuccess();
        }
      } catch (err) {
        console.error("Error details:", err.response?.data);

        // Don't logout on authentication errors, just show error message
        if (err.response?.status === 401) {
          toast.error("Authentication error. Please check your session.");
        } else {
          toast.error(err.response?.data?.message || "Error creating agent");
        }

        throw err;
      }
    },
  });

  // Unified search for name, email, phone
  const handleSearch = (ele) => {
    let search = ele.target.value.toLowerCase();
    filterData(search);
  };

  const handleDateChange = (date) => {
    setSelectDate(date);
    filterData(null, date);
  };

  // Filtering logic
  const filterData = (search = null, date = null) => {
    let filtered = agentsData;

    // Use current search if not provided
    const searchTerm =
      search !== null
        ? search
        : document.getElementById("searchAgent")?.value?.toLowerCase() || "";

    // Use current date if not provided
    const dateToUse = date !== null ? date : selectDate;

    if (searchTerm) {
      filtered = filtered.filter(
        (data) =>
          (data.fullName && data.fullName.toLowerCase().includes(searchTerm)) ||
          (data.email && data.email.toLowerCase().includes(searchTerm)) ||
          (data.phoneNumber &&
            data.phoneNumber.toLowerCase().includes(searchTerm))
      );
    }

    if (dateToUse && dateToUse.length > 0) {
      const selected = new Date(dateToUse[0]);
      filtered = filtered.filter((data) => {
        const created = new Date(data.createdAt);
        return (
          created.getFullYear() === selected.getFullYear() &&
          created.getMonth() === selected.getMonth() &&
          created.getDate() === selected.getDate()
        );
      });
    }
    setAgentsGrid(filtered);
  };

  const clearFilters = () => {
    setSelectDate();
    // Clear search input
    const searchInput = document.getElementById("searchAgent");
    if (searchInput) {
      searchInput.value = "";
    }
    // Reset status and agency filters
    const statusFilter = document.getElementById("status");
    const agencyFilter = document.getElementById("agency");
    if (statusFilter) statusFilter.value = "";
    if (agencyFilter) agencyFilter.value = "all";

    setAgentsGrid(agentsData);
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
                        id="searchAgent"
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
                      onClick={clearFilters}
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
                      Add Agent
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
                                  setAgentsGrid(agentsData);
                                } else {
                                  setAgentsGrid(
                                    agentsData?.filter((data) =>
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
                        <Col xxl={4} lg={6}>
                          <div>
                            <Label
                              htmlFor="agency"
                              className="form-label fw-semibold"
                            >
                              Agency
                            </Label>
                            <Input
                              type="select"
                              id="agency"
                              onChange={(e) => {
                                const value = e.target.value;
                                if (value === "all") {
                                  setAgentsGrid(agentsData);
                                } else {
                                  setAgentsGrid(
                                    agentsData?.filter((data) =>
                                      data.agency
                                        ? data.agency.name === value
                                        : false
                                    )
                                  );
                                }
                              }}
                            >
                              <option value="all">All Agencies</option>
                              {uniqueAgencies.map((agency, index) => (
                                <option key={index} value={agency}>
                                  {agency}
                                </option>
                              ))}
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
        <ModalHeader toggle={() => setModal(!modal)}>Add Agent</ModalHeader>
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
              <Input
                name="password"
                type="password"
                value={validation.values.password}
                onChange={validation.handleChange}
                invalid={
                  !!validation.errors.password && validation.touched.password
                }
              />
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
                {agencies && agencies.length > 0 ? (
                  agencies.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.name}
                    </option>
                  ))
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

AgentsFilter.propTypes = {
  agentsData: PropTypes.array.isRequired,
  setAgentsGrid: PropTypes.func.isRequired,
  onAddSuccess: PropTypes.func,
};

export default AgentsFilter;
