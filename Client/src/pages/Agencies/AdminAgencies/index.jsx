import React, { useEffect, useState } from "react";
import { Container } from "reactstrap";
import { getAdminAgencies, getAgencies } from "../../../api/management";

//Import Breadcrumb
import Breadcrumbs from "../../../components/Common/Breadcrumb";
import AdminAgenciesFilter from "./AdminAgenciesFilter";
import AdminAgenciesData from "./AdminAgenciesData";

const AdminAgencies = () => {
  document.title = "Jobs Grid | Skote - Vite React Admin & Dashboard Template";

  const [adminAgencies, setAdminAgencies] = useState([]);
  const [filteredAgencies, setFilteredAgencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [agencies, setAgencies] = useState([]);

  // Function to fetch and refresh data
  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch both admin agencies and agencies data
      const [adminResponse, agenciesResponse] = await Promise.all([
        getAdminAgencies(),
        getAgencies(),
      ]);
      const adminData = adminResponse.data;
      const agenciesData = agenciesResponse.data;

      console.log("Raw admin data:", adminData);
      console.log("Raw agencies data:", agenciesData);

      // Create a map of agency IDs to agency names
      const agencyMap = {};
      agenciesData.forEach((agency) => {
        agencyMap[agency._id] = agency;
      });

      console.log("Agency map:", agencyMap);

      // Merge agency data with admin agencies
      const enrichedAdminData = adminData.map((admin) => {
        console.log(`Processing admin ${admin.fullName}:`, {
          adminAgencyId: admin.agencyId,
          adminAgency: admin.agency,
          allAdminFields: Object.keys(admin),
          agencyInMap: agencyMap[admin.agencyId],
          result: admin.agencyId
            ? agencyMap[admin.agencyId] || admin.agencyId
            : null,
        });

        // Check if agency field might be named differently
        const agencyField = admin.agencyId || admin.agency || admin.agency_id;

        return {
          ...admin,
          agencyId: agencyField ? agencyMap[agencyField] || agencyField : null,
        };
      });

      console.log("Enriched admin data:", enrichedAdminData);

      setAdminAgencies(enrichedAdminData);
      setFilteredAgencies(enrichedAdminData);
      setAgencies(agenciesData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <div className="text-center my-5">Loading...</div>;

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumbs */}
          <Breadcrumbs title="Jobs" breadcrumbItem="Jobs Grid" />

          <AdminAgenciesFilter
            setJobGrid={setFilteredAgencies}
            jobData={adminAgencies}
            agencies={agencies}
            onAddSuccess={fetchData}
          />
          <AdminAgenciesData
            jobGrid={filteredAgencies}
            onAdminDeleted={fetchData}
          />
        </Container>
      </div>
    </React.Fragment>
  );
};

export default AdminAgencies;
