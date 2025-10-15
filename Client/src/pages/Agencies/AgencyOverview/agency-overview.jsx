import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import withRouter from "../../../components/Common/withRouter";
import { isEmpty } from "lodash";
import { Card, Col, Container, Row } from "reactstrap";

//Import Breadcrumb
import Breadcrumbs from "/src/components/Common/Breadcrumb";

import { fetchAgencyById } from "../../../store/agencies/actions";
import AgencyDetail from "./AgencyDetail";
import Overview from "./Overview";
import AgencyStats from "./AgencyStats";
import OverviewChart from "./overviewChart";
import {
  getAgentsByAgencyId,
  getCompanyManagers,
  getAdminAgencyById,
  getUserById,
  getCompanyById,
} from "../../../api/management";

//redux
import { useSelector, useDispatch } from "react-redux";
import { createSelector } from "reselect";
import { fetchCompanies } from "../../../store/companies/actions";

// Import permissions
import { getUserRole, getUserAgencyId } from "../../../utils/permissions";

const AgencyOverview = (props) => {
  document.title =
    "Agency Overview | Skote - Vite React Admin & Dashboard Template";

  const dispatch = useDispatch();

  const AgencyDetailProperties = createSelector(
    (state) => state.agencies,
    (agencies) => ({
      agencyDetail: agencies.agencyDetail,
    })
  );

  const { agencyDetail } = useSelector(AgencyDetailProperties);

  // Get company data from Redux store
  const {
    companyDetail,
    loading: companyLoading,
    error: companyError,
  } = useSelector((state) => state.companies);

  const [agents, setAgents] = useState([]);
  const [companyManagers, setCompanyManagers] = useState([]);
  const [adminAgency, setAdminAgency] = useState(null);
  const [localAgencyData, setLocalAgencyData] = useState(null);

  // State for processed agency with populated data
  const [processedAgency, setProcessedAgency] = useState(null);
  const [userCache, setUserCache] = useState(new Map());

  const params = props.router.params;
  const userRole = getUserRole();
  const agencyId = getUserAgencyId();

  // Use agency data from localStorage for ADMIN_AGENCY role
  useEffect(() => {
    if (userRole === "ADMIN_AGENCY" && agencyId) {
      try {
        const authUser = localStorage.getItem("authUser");
        if (authUser) {
          const userData = JSON.parse(authUser);
          const agencyData = userData.agencyId || userData.agency;
          if (agencyData && typeof agencyData === "object") {
            setLocalAgencyData(agencyData);
          }
        }
      } catch (error) {
        console.error("Error getting agency data from localStorage:", error);
      }
    }
  }, [userRole, agencyId]);

  // Determine which agency data to use
  const finalAgencyData =
    userRole === "ADMIN_AGENCY" ? localAgencyData : agencyDetail;

  // Function to fetch user details (same as in companies-overview.jsx)
  const fetchUserDetails = async (userId) => {
    if (userCache.has(userId)) {
      return userCache.get(userId);
    }

    try {
      const response = await getUserById(userId);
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
        role: userData.role || "Agent",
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
        role: "Agent",
        isInvalid: true,
      };
      setUserCache((prev) => new Map(prev).set(userId, fallbackUser));
      return fallbackUser;
    }
  };

  // Function to fetch company details
  const fetchCompanyDetails = async (companyId) => {
    try {
      const response = await getCompanyById(companyId);

      let companyData;
      if (response && response.data) {
        companyData = response.data.company || response.data || response;
      } else {
        companyData = response;
      }

      return {
        _id: companyData._id || companyId,
        nom: companyData.nom || "Unknown Company",
        logo: companyData.logo || "",
        email: companyData.email || "",
        telephone: companyData.telephone || "",
        address: companyData.address || {},
      };
    } catch (error) {
      console.error(
        `Error fetching company details for ID ${companyId}:`,
        error
      );
      return {
        _id: companyId,
        nom: "Unknown Company",
        logo: "",
        email: "",
        telephone: "",
        address: {},
        isInvalid: true,
      };
    }
  };

  // Process agents
  const processAgents = async (agentIds) => {
    const processedAgents = [];

    if (agentIds && agentIds.length > 0) {
      for (const agentId of agentIds) {
        if (typeof agentId === "string") {
          const agentDetails = await fetchUserDetails(agentId);
          processedAgents.push(agentDetails);
        }
      }
    }

    return processedAgents;
  };

  // Simple helper function to get company name
  const getCompanyName = (agencyData, companyData) => {
    // If agency has company as object with name
    if (agencyData?.company && typeof agencyData.company === "object") {
      return (
        agencyData.company.nom ||
        agencyData.company.name ||
        agencyData.company.companyName ||
        "N/A"
      );
    }

    // If agency has company as string ID
    if (agencyData?.company && typeof agencyData.company === "string") {
      return "N/A";
    }

    // If we have company data from Redux
    if (companyData && Object.keys(companyData).length > 0) {
      return (
        companyData.nom || companyData.name || companyData.companyName || "N/A"
      );
    }

    // Default fallback
    return "N/A";
  };

  // Helper function to find company manager for this agency
  const findCompanyManager = (companyManagers) => {
    if (!companyManagers || !Array.isArray(companyManagers)) return null;
    return companyManagers.find((manager) => manager.agencyId === agencyId);
  };

  useEffect(() => {
    dispatch(fetchCompanies());

    // Fetch company managers
    const fetchCompanyManagers = async () => {
      try {
        const response = await getCompanyManagers();
        setCompanyManagers(response.data);
      } catch (error) {
        console.error("Error fetching company managers:", error);
      }
    };

    // Only make API calls for non-ADMIN_AGENCY roles
    if (userRole !== "ADMIN_AGENCY" && params && params.id) {
      dispatch(fetchAgencyById(params.id));

      // Fetch agents for this agency
      const fetchAgents = async () => {
        try {
          const response = await getAgentsByAgencyId(params.id);
          setAgents(response.data || []);
        } catch (error) {
          console.error("Error fetching agents:", error);
          setAgents([]);
        }
      };

      fetchAgents();
    } else if (userRole === "ADMIN_AGENCY" && agencyId) {
      // For ADMIN_AGENCY, fetch agents using the agency ID from localStorage
      const fetchAgents = async () => {
        try {
          const response = await getAgentsByAgencyId(agencyId);
          setAgents(response.data || []);
        } catch (error) {
          console.error("Error fetching agents:", error);
          setAgents([]);
        }
      };

      fetchAgents();
    } else {
      // console.log("No params.id found or not ADMIN_AGENCY role!");
    }

    fetchCompanyManagers();
  }, [dispatch, params, userRole, agencyId]);

  useEffect(() => {

    if (
      finalAgencyData &&
      (finalAgencyData.adminAgency || finalAgencyData.adminAgencyId)
    ) {
      const fetchAdminAgency = async () => {
        try {
          // Try different possible property names
          const adminAgencyData =
            finalAgencyData.adminAgency || finalAgencyData.adminAgencyId;

          // Handle both string ID and ObjectId format
          const adminAgencyId =
            typeof adminAgencyData === "object"
              ? adminAgencyData.$oid || adminAgencyData._id
              : adminAgencyData;

          if (adminAgencyId && adminAgencyId !== "undefined") {
            const response = await getAdminAgencyById(adminAgencyId);
            setAdminAgency(response.data);
          } else {
            console.log("No valid admin agency ID found");
          }
        } catch (error) {
          console.error("Error fetching admin agency:", error);
        }
      };
      fetchAdminAgency();
    } else {
      console.log("No admin agency data found in agency:", finalAgencyData);
    }

    // Fetch company details if we have company ID
    if (
      finalAgencyData &&
      (finalAgencyData.company || finalAgencyData.companyId)
    ) {
      console.log("Company data found in agency:", finalAgencyData);
    } else {
      console.log("❌ No company data found in agency:", finalAgencyData);
    }
  }, [finalAgencyData, dispatch]);

  // Process agency data to add populated references (like in companies-overview.jsx)
  useEffect(() => {
    if (finalAgencyData && !isEmpty(finalAgencyData)) {
      const processAgencyWithPopulation = async () => {
        try {
          let populatedCompany = null;
          let populatedAgents = [];
          let populatedCompanyManager = null;
          let populatedAdminAgency = null;
          let populatedCreatedBy = null;

          // Populate company if it exists
          if (
            finalAgencyData.company &&
            typeof finalAgencyData.company === "string"
          ) {
            populatedCompany = await fetchCompanyDetails(
              finalAgencyData.company
            );
          } else if (typeof finalAgencyData.company === "object") {
            // Already populated
            populatedCompany = finalAgencyData.company;
          } else {
            console.log("❌ No company to populate");
          }

          // Populate agents if they exist
          if (finalAgencyData.agents && finalAgencyData.agents.length > 0) {
            // Check if agents are already populated (objects) or just IDs (strings)
            if (
              typeof finalAgencyData.agents[0] === "object" &&
              finalAgencyData.agents[0].fullName
            ) {
              // Agents are already populated by the backend
              populatedAgents = finalAgencyData.agents;
            } else {
              // Agents are just IDs, need to populate them
              populatedAgents = await processAgents(finalAgencyData.agents);
            }
          } else {
            console.log("❌ No agents to populate");
          }

          // Populate company manager if it exists
          if (
            finalAgencyData.companyManager &&
            typeof finalAgencyData.companyManager === "string"
          ) {
            console.log(
              "Processing company manager:",
              finalAgencyData.companyManager
            );
            populatedCompanyManager = await fetchUserDetails(
              finalAgencyData.companyManager
            );
            console.log(
              "✅ Company manager populated:",
              populatedCompanyManager
            );
          } else if (typeof finalAgencyData.companyManager === "object") {
            populatedCompanyManager = finalAgencyData.companyManager;
            console.log(
              "✅ Company manager already populated:",
              populatedCompanyManager
            );
          } else {
            console.log(
              "❌ No company manager to populate (companyManager is null)"
            );
          }

          // Populate admin agency if it exists
          if (
            finalAgencyData.adminAgency &&
            typeof finalAgencyData.adminAgency === "string"
          ) {
            console.log(
              "Processing admin agency:",
              finalAgencyData.adminAgency
            );
            populatedAdminAgency = await fetchUserDetails(
              finalAgencyData.adminAgency
            );
            console.log("✅ Admin agency populated:", populatedAdminAgency);
          } else if (typeof finalAgencyData.adminAgency === "object") {
            populatedAdminAgency = finalAgencyData.adminAgency;
            console.log(
              "✅ Admin agency already populated:",
              populatedAdminAgency
            );
          } else {
            console.log("❌ No admin agency to populate");
          }

          // Populate created by if it exists
          if (
            finalAgencyData.createdBy &&
            typeof finalAgencyData.createdBy === "string"
          ) {
            console.log("Processing created by:", finalAgencyData.createdBy);
            populatedCreatedBy = await fetchUserDetails(
              finalAgencyData.createdBy
            );
          } else if (typeof finalAgencyData.createdBy === "object") {
            populatedCreatedBy = finalAgencyData.createdBy;
          }

          const agencyWithPopulation = {
            ...finalAgencyData,
            company: populatedCompany,
            agents: populatedAgents,
            companyManager: populatedCompanyManager,
            adminAgency: populatedAdminAgency,
            createdBy: populatedCreatedBy,
          };

          setProcessedAgency(agencyWithPopulation);
        } catch (error) {
          console.error("Error processing agency population:", error);
          setProcessedAgency(finalAgencyData);
        }
      };

      processAgencyWithPopulation();
    } else {
      setProcessedAgency(null);
    }
  }, [finalAgencyData]);

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumbs */}
          <Breadcrumbs title="Agencies" breadcrumbItem="Agency Overview" />

          {!isEmpty(processedAgency || finalAgencyData) && (
            <>
              {/* Agency Statistics - Full Width */}
              <Row className="mb-4">
                <Col lg="12">
                  <AgencyStats
                    agency={processedAgency || finalAgencyData}
                    agents={processedAgency?.agents || agents}
                    company={processedAgency?.company || companyDetail}
                  />
                </Col>
              </Row>

              {/* Main Content Row */}
              <Row>
                <Col lg="8">
                  <AgencyDetail
                    agency={processedAgency || finalAgencyData}
                    agents={processedAgency?.agents || agents}
                    companyManager={
                      processedAgency?.companyManager ||
                      findCompanyManager(companyManagers)
                    }
                    adminAgency={processedAgency?.adminAgency || adminAgency}
                    company={processedAgency?.company || companyDetail}
                    getCompanyName={getCompanyName}
                  />
                </Col>

                <Col lg="4">
                  <div className="d-flex flex-column gap-3">
                    <Overview
                      agency={processedAgency || finalAgencyData}
                      company={processedAgency?.company || companyDetail}
                      getCompanyName={getCompanyName}
                    />
                    <Card style={{ borderRadius: 12 }}>
                      <OverviewChart
                        agencyId={(processedAgency || finalAgencyData)?._id}
                        agents={processedAgency?.agents || agents}
                      />
                    </Card>
                  </div>
                </Col>
              </Row>
            </>
          )}
        </Container>
      </div>
    </React.Fragment>
  );
};

AgencyOverview.propTypes = {
  router: PropTypes.shape({
    params: PropTypes.shape({
      id: PropTypes.string,
    }),
  }).isRequired,
};

export default withRouter(AgencyOverview);
