import React, { useEffect, useState } from "react";
import { Container } from "reactstrap";
import CompanyManagersFilter from "./CompanyManagersFilter";
import CompanyManagersData from "./CompanyManagersData";
import Breadcrumbs from "../../../components/Common/Breadcrumb";
import { getCompanyManagers } from "../../../api/management";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const CompanyManagers = () => {
  document.title =
    "Company Managers | Skote - Vite React Admin & Dashboard Template";

  const [companyManagers, setCompanyManagers] = useState([]);
  const [filteredCompanyManagers, setFilteredCompanyManagers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchManagers = () => {
    setLoading(true);
    getCompanyManagers()
      .then((response) => {
        setCompanyManagers(response.data);
        setFilteredCompanyManagers(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching company managers:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchManagers();
  }, []);

  const handleManagerDeleted = () => {
    fetchManagers();
  };

  const handleAddSuccess = () => {
    fetchManagers();
    toast.success("Company manager added successfully!");
  };

  if (loading) return <div className="text-center my-5">Loading...</div>;

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs
            title="Company Managers"
            breadcrumbItem="Company Managers"
          />

          <CompanyManagersFilter
            setCompanyManagers={setFilteredCompanyManagers}
            companyManagers={companyManagers}
            onAddSuccess={handleAddSuccess}
          />
          <CompanyManagersData
            companyManagers={filteredCompanyManagers}
            onManagerDeleted={handleManagerDeleted}
          />
          <ToastContainer />
        </Container>
      </div>
    </React.Fragment>
  );
};

export default CompanyManagers;
