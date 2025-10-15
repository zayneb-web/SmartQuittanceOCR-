import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, CardBody, Spinner } from "reactstrap";
import { useSelector, useDispatch } from "react-redux";
import { createSelector } from "reselect";
import { fetchCompanies } from "../../store/companies/actions";
import Breadcrumbs from "../../components/Common/Breadcrumb";
import { getUserRole } from "../../utils/permissions";

const MyCompany = () => {
  document.title = "My Company";

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const CompaniesProperties = createSelector(
    (state) => state.companies,
    (companies) => ({
      companies: companies.companies,
      loading: companies.loading,
      error: companies.error,
    })
  );

  const { companies } = useSelector(CompaniesProperties);

  useEffect(() => {
    const userRole = getUserRole();

    // Only allow COMPANY_MANAGER and FINANCE_COMPANY_MANAGER to access this page
    if (
      userRole !== "COMPANY_MANAGER" &&
      userRole !== "FINANCE_COMPANY_MANAGER"
    ) {
      navigate("/dashboard");
      return;
    }

    // Fetch companies to find the user's company
    dispatch(fetchCompanies())
      .then(() => {
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load company data");
        setLoading(false);
      });
  }, [dispatch, navigate]);

  useEffect(() => {
    if (companies && companies.length > 0 && !loading) {
      // Get user data from localStorage
      const authUser = localStorage.getItem("authUser");
      if (authUser) {
        const userData = JSON.parse(authUser);
        const userId = userData._id;

        // Find the company where the current user is a manager
        const userCompany = companies.find(
          (company) => company.managers && company.managers.includes(userId)
        );

        if (userCompany) {
          // Always redirect to the company overview page, regardless of company name
          navigate(`/companies-overview/${userCompany._id}`);
        } else {
          setError("No company found for this user");
        }
      } else {
        setError("User data not found");
      }
    }
  }, [companies, loading, navigate]);

  if (loading) {
    return (
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs title="My Company" breadcrumbItem="Company Overview" />
          <Row>
            <Col lg="12">
              <Card>
                <CardBody className="text-center">
                  <Spinner color="primary" />
                  <p className="mt-3">Loading your company information...</p>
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
          <Breadcrumbs title="My Company" breadcrumbItem="Company Overview" />
          <Row>
            <Col lg="12">
              <Card>
                <CardBody className="text-center">
                  <div className="text-danger">
                    <i className="bx bx-error-circle fs-1"></i>
                    <h4 className="mt-3">Error</h4>
                    <p>{error}</p>
                    <button
                      className="btn btn-primary"
                      onClick={() => navigate("/dashboard")}
                    >
                      Go to Dashboard
                    </button>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    );
  }

  return null; // This should not be reached as we redirect
};

export default MyCompany;
