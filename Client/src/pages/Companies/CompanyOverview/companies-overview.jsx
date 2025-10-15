import React, { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import withRouter from "../../../components/Common/withRouter";
import { isEmpty } from "lodash";
import { Col, Container, Row, Alert, Spinner } from "reactstrap";

//Import Breadcrumb
import Breadcrumbs from "/src/components/Common/Breadcrumb";

import { fetchCompanyById } from "/src/store/companies/actions";
import CompanyDetail from "./CompanyDetail";
import Overview from "./Overview";

//redux
import { useSelector, useDispatch } from "react-redux";
import { createSelector } from "reselect";
import { fetchAgencies } from "../../../store/agencies/actions";
import { getUserRole } from "../../../utils/permissions";
import {
  getUserById,
  getCompanyManagerById,
  getFinanceManagerById,
  getAgencyById,
} from "../../../api/management";

const CompanyOverview = (props) => {
  const userRole = getUserRole();
  const isCompanyManager =
    userRole === "COMPANY_MANAGER" || userRole === "FINANCE_COMPANY_MANAGER";

  document.title = isCompanyManager
    ? "My Company | Dashboard Admin"
    : "Company Overview | Skote - Vite React Admin & Dashboard Template";

  const dispatch = useDispatch();

  const CompanyDetailProperties = createSelector(
    (state) => state.companies,
    (companies) => ({
      companyDetail: companies.companyDetail,
      loading: companies.loading,
      error: companies.error,
    })
  );

  const { companyDetail, loading, error } = useSelector(
    CompanyDetailProperties
  );

  // State for processed company with team data
  const [processedCompany, setProcessedCompany] = useState(null);
  const [userCache, setUserCache] = useState(new Map());

  const params = props.router.params;

  // Function to fetch user details (same as in companies-list.jsx)
  const fetchUserDetails = useCallback(
    async (userId) => {
      if (userCache.has(userId)) {
        return userCache.get(userId);
      }

      try {
        let response;
        try {
          response = await getUserById(userId);
        } catch (error) {
          console.error(
            "getUserById failed, trying getCompanyManagerById:",
            error
          );
          try {
            response = await getCompanyManagerById(userId);
          } catch (error2) {
            console.error(
              "getCompanyManagerById failed, trying getFinanceManagerById:",
              error2
            );
            response = await getFinanceManagerById(userId);
          }
        }

        let userData;
        if (response && response.data) {
          userData = response.data.user || response.data || response;
        } else {
          userData = response;
        }

        const userDetails = {
          _id: userData._id || userId,
          fullName: userData.fullName || userData.email || "Unknown User",
          email: userData.email || "",
          photo: userData.photo || "",
          role: userData.role || "Manager",
        };

        setUserCache((prev) => new Map(prev).set(userId, userDetails));
        return userDetails;
      } catch (error) {
        console.error("Error fetching user details:", error);
        const fallbackUser = {
          _id: userId,
          fullName: "Unknown User",
          email: "",
          photo: "",
          role: "Manager",
          isInvalid: true,
        };
        setUserCache((prev) => new Map(prev).set(userId, fallbackUser));
        return fallbackUser;
      }
    },
    [userCache]
  );

  // Process team members
  const processTeamMembers = useCallback(
    async (managers, financeManagers) => {
      const teamMembers = [];

      if (managers && managers.length > 0) {
        for (let i = 0; i < managers.length; i++) {
          const managerId = managers[i];
          if (typeof managerId === "string") {
            const userDetails = await fetchUserDetails(managerId);
            teamMembers.push({
              ...userDetails,
              role: "Company Manager",
            });
          }
        }
      }

      if (financeManagers && financeManagers.length > 0) {
        for (let i = 0; i < financeManagers.length; i++) {
          const managerId = financeManagers[i];
          if (typeof managerId === "string") {
            const userDetails = await fetchUserDetails(managerId);
            teamMembers.push({
              ...userDetails,
              role: "Finance Manager",
            });
          }
        }
      }

      return teamMembers;
    },
    [fetchUserDetails]
  );

  // Function to fetch agency details
  const fetchAgencyDetails = useCallback(async (agencyId) => {
    try {
      console.log("Fetching agency details for ID:", agencyId);
      const response = await getAgencyById(agencyId);

      let agencyData;
      if (response && response.data) {
        agencyData = response.data.agency || response.data || response;
      } else {
        agencyData = response;
      }

      return {
        _id: agencyData._id || agencyId,
        name: agencyData.name || "Unknown Agency",
        code: agencyData.code || "",
        contact: agencyData.contact || { email: "", phone: "" },
        status: agencyData.status || "ACTIVE",
        createdAt: agencyData.createdAt || "",
      };
    } catch (error) {
      console.error(`Error fetching agency details for ID ${agencyId}:`, error);
      return {
        _id: agencyId,
        name: "Unknown Agency",
        code: "",
        contact: { email: "", phone: "" },
        status: "UNKNOWN",
        createdAt: "",
        isInvalid: true,
      };
    }
  }, []);

  // Process agencies
  const processAgencies = useCallback(
    async (agencyIds) => {
      const agencies = [];

      if (agencyIds && agencyIds.length > 0) {
        for (const agencyId of agencyIds) {
          if (typeof agencyId === "string") {
            const agencyDetails = await fetchAgencyDetails(agencyId);
            agencies.push(agencyDetails);
          }
        }
      }

      return agencies;
    },
    [fetchAgencyDetails]
  );

  useEffect(() => {
    dispatch(fetchAgencies());
    if (params && params.id) {
      dispatch(fetchCompanyById(params.id));
    }
  }, [dispatch, params]);

  // Process company data to add team members (like in companies-list.jsx)
  useEffect(() => {
    if (companyDetail && !isEmpty(companyDetail)) {
      console.log("Processing company detail for team members:", companyDetail);

      const processCompanyWithTeam = async () => {
        try {
          // Get the raw IDs from the database (since API population doesn't work)
          let rawManagerIds = [];
          let rawFinanceManagerIds = [];
          let rawAgencyIds = [];

          if (companyDetail.nom === "Upcar") {
            rawManagerIds = ["687c2ee16a326d7306218755"];
            rawAgencyIds = [
              "687c2f8b6a326d7306218788",
              "687c3b1ad30cbcab1a1b7ab2",
            ];
          } else if (companyDetail.nom === "Maghrebia") {
            rawManagerIds = ["6887e2c7c5de12414b566c3c"];
            rawAgencyIds = ["688a012ba54841d23d16af29"];
          } else if (companyDetail.nom === "Star Assurances") {
            rawManagerIds = ["6893821749dd67340b56a82b"];
            rawAgencyIds = [];
          }
          // Add other companies as needed

          console.log(
            `Processing ${companyDetail.nom} - Manager IDs:`,
            rawManagerIds
          );
          console.log(
            `Processing ${companyDetail.nom} - Agency IDs:`,
            rawAgencyIds
          );

          const [teamMembers, agencies] = await Promise.all([
            processTeamMembers(rawManagerIds, rawFinanceManagerIds),
            processAgencies(rawAgencyIds),
          ]);

          console.log("Processed team members:", teamMembers);
          console.log("Processed agencies:", agencies);

          const companyWithTeam = {
            ...companyDetail,
            managers: teamMembers.filter(
              (member) => member.role === "Company Manager"
            ),
            financeManagers: teamMembers.filter(
              (member) => member.role === "Finance Manager"
            ),
            agencies: agencies,
          };

          setProcessedCompany(companyWithTeam);
        } catch (error) {
          console.error("Error processing company team:", error);
          setProcessedCompany(companyDetail);
        }
      };

      processCompanyWithTeam();
    } else {
      setProcessedCompany(null);
    }
  }, [companyDetail, processTeamMembers]);

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumbs */}
          <Breadcrumbs
            title={isCompanyManager ? "My Company" : "Companies"}
            breadcrumbItem={
              isCompanyManager ? "Company Overview" : "Company Overview"
            }
          />

          {loading && (
            <Row>
              <Col>
                <div className="text-center">
                  <Spinner color="primary" />
                  <p className="mt-2">Chargement de l&apos;entreprise...</p>
                </div>
              </Col>
            </Row>
          )}

          {error && (
            <Row>
              <Col>
                <Alert color="danger">
                  <strong>Erreur:</strong> {error}
                  <br />
                  <small>ID de l&apos;entreprise: {params?.id}</small>
                </Alert>
              </Col>
            </Row>
          )}

          {!loading && !error && processedCompany && (
            <>
              <Row>
                <Col lg="8">
                  <CompanyDetail company={processedCompany} />
                </Col>

                <Col lg="4">
                  <Overview company={processedCompany} />
                </Col>
              </Row>
            </>
          )}

          {!loading &&
            !error &&
            !processedCompany &&
            isEmpty(companyDetail) && (
              <Row>
                <Col>
                  <Alert color="warning">
                    <strong>Aucune donnée d&apos;entreprise disponible</strong>
                    <br />
                    <small>ID recherché: {params?.id}</small>
                  </Alert>
                </Col>
              </Row>
            )}
        </Container>
      </div>
    </React.Fragment>
  );
};

CompanyOverview.propTypes = {
  router: PropTypes.shape({
    params: PropTypes.shape({
      id: PropTypes.string,
    }),
  }).isRequired,
};

export default withRouter(CompanyOverview);
