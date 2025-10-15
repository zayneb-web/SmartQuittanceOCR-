import React, { useEffect, useState } from "react";
import { Container } from "reactstrap";
import { getAgents } from "../../../api/management";

//Import Breadcrumb
import Breadcrumbs from "../../../components/Common/Breadcrumb";
import AgentsFilter from "./AgentsFilter";
import AgentsData from "./AgentsData";

const Agents = () => {
  document.title = "Agents | Skote - Vite React Admin & Dashboard Template";

  const [agents, setAgents] = useState([]);
  const [filteredAgents, setFilteredAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAgents = () => {
    setLoading(true);
    getAgents()
      .then((response) => {
        setAgents(response.data);
        setFilteredAgents(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error loading agents:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadAgents();
  }, []);

  if (loading) return <div className="text-center my-5">Loading...</div>;

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumbs */}
          <Breadcrumbs title="Agents" breadcrumbItem="Agents List" />

          <AgentsFilter
            setAgentsGrid={setFilteredAgents}
            agentsData={agents}
            onAddSuccess={loadAgents}
          />
          <AgentsData agentsGrid={filteredAgents} onAgentDeleted={loadAgents} />
        </Container>
      </div>
    </React.Fragment>
  );
};

export default Agents;
