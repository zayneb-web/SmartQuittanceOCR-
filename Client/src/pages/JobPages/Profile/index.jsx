import React, { useEffect, useState, useCallback } from "react";
import { Card, CardBody, Col, Container, Row } from "reactstrap";
import { useParams, useNavigate } from "react-router-dom";
import { getUserById } from "../../../api/management";
import { useDispatch, useSelector } from "react-redux";
import { getProfileSuccess } from "../../../store/profiles/actions";
import { activityService } from "../../../services/activityService";

//import images
import AboutUs from "./AboutUs";
import Sidebar from "./Sidebar";

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [activitiesError, setActivitiesError] = useState(null);
  const [activitiesPagination, setActivitiesPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalActivities: 0,
    hasNextPage: false,
    hasPrevPage: false,
    limit: 10,
  });
  const [activityTypeFilter, setActivityTypeFilter] = useState("");

  // Get the updated profile from Redux store
  const updatedProfile = useSelector((state) => state.profiles.profile);

  const fetchProfile = useCallback(async () => {
    if (id) {
      setLoading(true);
      try {
        console.log("Fetching profile for ID:", id);
        const res = await getUserById(id);
        console.log("Profile API response:", res);
        setProfile(res.data);
        dispatch(getProfileSuccess(res.data));
        setError(null);
      } catch (err) {
        console.error(err, "Error fetching profile:");

        // Gérer les erreurs spécifiques sans déconnexion
        if (err.response?.status === 404) {
          setError("Utilisateur non trouvé");
        } else if (err.response?.status === 403) {
          setError("Vous n'avez pas les permissions pour voir ce profil");
        } else if (err.response?.status === 401) {
          // Ne pas déconnecter automatiquement, juste afficher l'erreur
          setError("Erreur d'authentification. Veuillez vous reconnecter.");
          // Optionnel : rediriger vers login après un délai
          setTimeout(() => {
            navigate("/login");
          }, 3000);
        } else {
          setError(err.message || "Erreur lors du chargement du profil");
        }
      } finally {
        setLoading(false);
      }
    }
  }, [id, dispatch, navigate]);

  const fetchUserActivities = useCallback(
    async (page = 1, type = activityTypeFilter) => {
      if (id) {
        setActivitiesLoading(true);
        try {
          const response = await activityService.getUserActivities(
            id,
            page,
            10,
            type || null
          );
          setActivities(response.activities || []);
          setActivitiesPagination(
            response.pagination || {
              currentPage: 1,
              totalPages: 1,
              totalActivities: 0,
              hasNextPage: false,
              hasPrevPage: false,
              limit: 10,
            }
          );
          setActivitiesError(null);
        } catch (err) {
          console.log(err, "Profile activities not available, showing empty state");
          // Don't set error, just show empty state
          setActivities([]);
          setActivitiesError(null);
        } finally {
          setActivitiesLoading(false);
        }
      }
    },
    [id, activityTypeFilter]
  );

  const handlePageChange = (newPage) => {
    fetchUserActivities(newPage);
  };

  const handleTypeFilterChange = (type) => {
    setActivityTypeFilter(type);
    fetchUserActivities(1, type);
  };

  useEffect(() => {
    fetchProfile();
    fetchUserActivities();
  }, [fetchProfile, fetchUserActivities]);

  // Refresh profile when Redux store is updated
  useEffect(() => {
    if (updatedProfile && updatedProfile._id === id) {
      setProfile(updatedProfile);
    }
  }, [updatedProfile, id]);

  document.title = "Profile Overview | Abshore";

  if (loading) {
    return (
      <div className="page-content">
        <Container fluid>
          <Row>
            <Col lg={12}>
              <Card>
                <CardBody className="text-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-2">Chargement du profil...</p>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-content">
        <Container fluid>
          <Row>
            <Col lg={12}>
              <Card>
                <CardBody className="text-center">
                  <div className="alert alert-danger" role="alert">
                    <i className="bx bx-error-circle me-2"></i>
                    {error}
                  </div>
                  <button
                    className="btn btn-primary mt-2"
                    onClick={() => navigate(-1)}
                  >
                    Retour
                  </button>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    );
  }

  console.log("Raw profile from API:", profile);
  const user = profile?.user || profile;
  const mappedProfile = user
    ? {
        ...user,
        phone: user.phoneNumber || "",
        companyName: user.company?.nom || user.agency?.name || "Not specified",
        agencyName: user.agency?.name || "Not specified",
        occupation: user.occupation || "",
        experience: user.experience || "",
        status: user.isActive ? "Active" : "Inactive",
        avatar: user.photo || "",
        email: user.email || "",
        gender: user.gender || "",
      }
    : {};

  console.log("Mapped Profile:", mappedProfile);

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Row>
            <Col lg={12}>
              <Card className="mx-n4 mt-n4 bg-info-subtle">
                <CardBody>
                  <div className="text-center mb-4">
                    <img
                      src={mappedProfile.avatar}
                      alt=""
                      className="avatar-md rounded-circle mx-auto d-block"
                    />
                    <h5 className="mt-3 mb-1">
                      {mappedProfile.fullName || "User Name"}
                    </h5>
                    <p className="text-muted mb-3">
                      {mappedProfile.role || "Role"}
                    </p>
                    <div className="mx-auto">
                      {mappedProfile.status && (
                        <span className="badge me-1 text-bg-success">
                          {mappedProfile.status}
                        </span>
                      )}
                      {mappedProfile.skills?.map((skill, index) => (
                        <span
                          key={index}
                          className="badge me-1 text-bg-warning"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>

          <Row>
            <Sidebar
              profile={mappedProfile}
              onProfileUpdate={() => {
                fetchProfile();
                fetchUserActivities(1, activityTypeFilter);
              }}
            />
            <AboutUs
              profile={mappedProfile}
              activities={activities}
              activitiesLoading={activitiesLoading}
              activitiesError={activitiesError}
              activitiesPagination={activitiesPagination}
              onPageChange={handlePageChange}
              onTypeFilterChange={handleTypeFilterChange}
              activityTypeFilter={activityTypeFilter}
              onRefreshActivities={() =>
                fetchUserActivities(
                  activitiesPagination.currentPage,
                  activityTypeFilter
                )
              }
            />
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default Profile;
