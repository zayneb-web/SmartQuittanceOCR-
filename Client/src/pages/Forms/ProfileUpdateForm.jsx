import { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Row,
  Col,
  Alert,
  FormFeedback,
} from "reactstrap";
import { useDispatch, useSelector } from "react-redux";
import { updateUserProfile, handleFileUpload } from "../../api/management";
import { getProfileSuccess } from "../../store/profiles/actions";
import PropTypes from "prop-types";

const ProfileUpdateForm = ({ onCloseModal }) => {
  const dispatch = useDispatch();
  const { profile, error } = useSelector((state) => state.profiles);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    city: "",
    state: "",
    country: "",
    occupation: "",
    photo: "",
    gender: "",
    about: "",
    experience: "",
  });

  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    if (profile) {
      const user = profile?.user || profile;
      const mappedUser = {
        fullName: user.fullName || "",
        email: user.email || "",
        phoneNumber: user.phoneNumber || "",
        city: user.city || "",
        state: user.state || "",
        country: user.country || "",
        occupation: user.occupation || "",
        photo: user.photo || "",
        gender: user.gender || "",
        about: user.about || "",
        experience: user.experience || "",
      };
      setFormData(mappedUser);
      setSelectedImage(user.photo || null);
    }
  }, [profile]);

  const validateForm = () => {
    const errors = {};

    if (
      formData.fullName &&
      (formData.fullName.length < 2 || formData.fullName.length > 100)
    ) {
      errors.fullName = "Name must be between 2 and 100 characters";
    }

    if (formData.phoneNumber && formData.phoneNumber.length < 8) {
      errors.phoneNumber = "Phone number must be at least 8 characters";
    }

    if (
      formData.gender &&
      !["male", "female", "other"].includes(formData.gender)
    ) {
      errors.gender = "Gender must be 'male', 'female' or 'other'";
    }

    if (
      formData.experience &&
      (isNaN(formData.experience) || formData.experience < 0)
    ) {
      errors.experience = "Experience must be a positive number";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors({ ...validationErrors, [name]: null });
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        setIsSubmitting(true); // Optionally show a loading state
        const url = await handleFileUpload(file, "image");
        setSelectedImage(url);
        setFormData((prev) => ({
          ...prev,
          photo: url,
        }));
      } catch (err) {
        console.error("Image upload failed:", err);
        setValidationErrors((prev) => ({
          ...prev,
          photo: "Image upload failed",
        }));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    // Ensure profile data and user ID are available before submitting
    const userToUpdate = profile?.user || profile;
    if (!userToUpdate || !userToUpdate._id) {
      console.error("Error: Profile data or user ID not found.", {
        profile,
        userToUpdate,
      });
      setValidationErrors({
        ...validationErrors,
        submit: "Profile data not loaded. Please try again.",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await updateUserProfile(userToUpdate._id, formData);

      if (response) {
        // Update the profile in Redux store with new data
        dispatch(getProfileSuccess(response.data));
        setSuccess(true);

        // Close modal after a short delay to allow Redux store to update
        setTimeout(() => {
          if (onCloseModal) {
            onCloseModal();
          }
          setSuccess(false);
          setValidationErrors({});
          setIsSubmitting(false);
        }, 1500);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      setValidationErrors({
        ...validationErrors,
        submit: error.response?.data?.message || "Error updating profile",
      });
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardBody>
        <h4 className="card-title mb-4">Update Profile</h4>
        {error && (
          <Alert color="danger" timeout={3000}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert color="success" timeout={3000}>
            Profile updated successfully!
          </Alert>
        )}
        {validationErrors.submit && (
          <Alert color="danger" timeout={3000}>
            {validationErrors.submit}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={6}>
              <FormGroup className="mb-3">
                <Label for="name">Full Name</Label>
                <Input
                  type="text"
                  name="fullName"
                  id="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  invalid={!!validationErrors.fullName}
                />
                {validationErrors.fullName && (
                  <div className="text-danger">{validationErrors.fullName}</div>
                )}
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup className="mb-3">
                <Label for="email">Email</Label>
                <Input
                  type="email"
                  name="email"
                  id="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                />
              </FormGroup>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <FormGroup className="mb-3">
                <Label for="phoneNumber">Phone Number</Label>
                <Input
                  type="tel"
                  name="phoneNumber"
                  id="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                  invalid={!!validationErrors.phoneNumber}
                />
                {validationErrors.phoneNumber && (
                  <div className="text-danger">
                    {validationErrors.phoneNumber}
                  </div>
                )}
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup className="mb-3">
                <Label for="gender">Gender</Label>
                <Input
                  type="select"
                  name="gender"
                  id="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  invalid={!!validationErrors.gender}
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </Input>
                {validationErrors.gender && (
                  <div className="text-danger">{validationErrors.gender}</div>
                )}
              </FormGroup>
            </Col>
          </Row>

          <Row>
            <Col md={4}>
              <FormGroup className="mb-3">
                <Label for="city">City</Label>
                <Input
                  type="text"
                  name="city"
                  id="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="Enter your city"
                />
              </FormGroup>
            </Col>
            <Col md={4}>
              <FormGroup className="mb-3">
                <Label for="state">State</Label>
                <Input
                  type="text"
                  name="state"
                  id="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  placeholder="Enter your state"
                />
              </FormGroup>
            </Col>
            <Col md={4}>
              <FormGroup className="mb-3">
                <Label for="country">Country</Label>
                <Input
                  type="text"
                  name="country"
                  id="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  placeholder="Enter your country"
                />
              </FormGroup>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <FormGroup className="mb-3">
                <Label for="occupation">Occupation</Label>
                <Input
                  type="text"
                  name="occupation"
                  id="occupation"
                  value={formData.occupation}
                  onChange={handleInputChange}
                  placeholder="Enter your occupation"
                />
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup className="mb-3">
                <Label for="experience">Experience (years)</Label>
                <Input
                  type="number"
                  name="experience"
                  id="experience"
                  value={formData.experience}
                  onChange={handleInputChange}
                  placeholder="Enter years of experience"
                  invalid={!!validationErrors.experience}
                />
                {validationErrors.experience && (
                  <div className="text-danger">
                    {validationErrors.experience}
                  </div>
                )}
              </FormGroup>
            </Col>
          </Row>

          <FormGroup className="mb-3">
            <Label for="about">About</Label>
            <Input
              type="textarea"
              name="about"
              id="about"
              value={formData.about}
              onChange={handleInputChange}
              placeholder="Tell us about yourself"
              rows="4"
            />
          </FormGroup>

          <FormGroup className="mb-3">
            <Label for="photo">Profile Photo</Label>
            <Input
              type="file"
              name="photo"
              id="photo"
              onChange={handleImageChange}
              accept="image/*"
              invalid={!!validationErrors.photo}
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
            {validationErrors.photo && (
              <FormFeedback>{validationErrors.photo}</FormFeedback>
            )}
          </FormGroup>

          <div className="text-end">
            <Button color="primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Updating..." : "Update Profile"}
            </Button>
          </div>
        </Form>
      </CardBody>
    </Card>
  );
};

ProfileUpdateForm.propTypes = {
  onCloseModal: PropTypes.func,
};

export default ProfileUpdateForm;
