import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Badge } from "reactstrap";
import PropTypes from "prop-types";

const SearchDropdown = ({ isOpen, onClose, searchQuery, searchData }) => {
  const [results, setResults] = useState({
    companies: [],
    quittances: [],
    agencies: [],
    users: [],
    agents: [],
  });
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setResults({
        companies: [],
        quittances: [],
        agencies: [],
        users: [],
        agents: [],
      });
      return;
    }

    const searchTerm = searchQuery.toLowerCase().trim();
    const newResults = {
      companies: [],
      quittances: [],
      agencies: [],
      users: [],
      agents: [],
    };

    // Search companies
    if (searchData.companies) {
      newResults.companies = searchData.companies.filter(
        (company) =>
          company.nom?.toLowerCase().includes(searchTerm) ||
          company.code?.toLowerCase().includes(searchTerm) ||
          company.email?.toLowerCase().includes(searchTerm)
      );
    }

    // Search quittances
    if (searchData.quittances) {
      newResults.quittances = searchData.quittances.filter(
        (quittance) =>
          quittance.code_quittance?.toLowerCase().includes(searchTerm) ||
          quittance.numero_contrat?.toLowerCase().includes(searchTerm) ||
          quittance.beneficiaire?.toLowerCase().includes(searchTerm) ||
          quittance.company?.nom?.toLowerCase().includes(searchTerm)
      );
    }

    // Search agencies
    if (searchData.agencies) {
      newResults.agencies = searchData.agencies.filter(
        (agency) =>
          agency.name?.toLowerCase().includes(searchTerm) ||
          agency.code?.toLowerCase().includes(searchTerm) ||
          agency.contact?.email?.toLowerCase().includes(searchTerm)
      );
    }

    // Search users
    if (searchData.users) {
      newResults.users = searchData.users.filter(
        (user) =>
          user.fullName?.toLowerCase().includes(searchTerm) ||
          user.name?.toLowerCase().includes(searchTerm) ||
          user.email?.toLowerCase().includes(searchTerm)
      );
    }

    // Search agents from agencies data
    if (searchData.agencies) {
      const allAgents = [];
      searchData.agencies.forEach((agency) => {
        if (agency.agents && Array.isArray(agency.agents)) {
          agency.agents.forEach((agent) => {
            // Add agency info to agent for context
            const agentWithAgency = {
              ...agent,
              agency: { name: agency.name },
            };
            allAgents.push(agentWithAgency);
          });
        }
      });

      newResults.agents = allAgents.filter(
        (agent) =>
          agent.fullName?.toLowerCase().includes(searchTerm) ||
          agent.name?.toLowerCase().includes(searchTerm) ||
          agent.email?.toLowerCase().includes(searchTerm) ||
          agent.phone?.toLowerCase().includes(searchTerm) ||
          agent.agency?.name?.toLowerCase().includes(searchTerm)
      );
    }

    setResults(newResults);
  }, [searchQuery, searchData]);

  const getEntityIcon = (entityType) => {
    switch (entityType) {
      case "companies":
        return "bx bx-building";
      case "quittances":
        return "bx bx-file";
      case "agencies":
        return "bx bx-store";
      case "users":
        return "bx bx-user";
      case "agents":
        return "bx bx-user-circle";
      default:
        return "bx bx-search";
    }
  };

  const getEntityColor = (entityType) => {
    switch (entityType) {
      case "companies":
        return "primary";
      case "quittances":
        return "success";
      case "agencies":
        return "info";
      case "users":
        return "warning";
      case "agents":
        return "danger";
      default:
        return "secondary";
    }
  };

  const getEntityLink = (entityType, item) => {
    switch (entityType) {
      case "companies":
        return `/companies-overview/${item._id || item.id}`;
      case "quittances":
        return `/quittance/${item._id || item.id}`;
      case "agencies":
        return `/agency-overview/${item._id || item.id}`;
      case "users":
        return `/user-profile/${item._id || item.id}`;
      case "agents":
        return `/agents/${item._id || item.id}`;
      default:
        return "#";
    }
  };

  const getEntityTitle = (entityType, item) => {
    switch (entityType) {
      case "companies":
        return item.nom || item.name || "N/A";
      case "quittances":
        return item.code_quittance || "N/A";
      case "agencies":
        return item.name || "N/A";
      case "users":
        return item.fullName || item.name || "N/A";
      case "agents":
        return item.fullName || item.name || "N/A";
      default:
        return "N/A";
    }
  };

  const getEntitySubtitle = (entityType, item) => {
    switch (entityType) {
      case "companies":
        return item.email || item.code || "";
      case "quittances":
        return `${item.beneficiaire || ""} - ${item.company?.nom || ""}`;
      case "agencies":
        return item.contact?.email || item.code || "";
      case "users":
        return item.email || item.role || "";
      case "agents":
        return `${item.email || ""} - ${item.agency?.name || ""}`;
      default:
        return "";
    }
  };

  const totalResults = Object.values(results).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="dropdown-menu dropdown-menu-lg dropdown-menu-end p-0 show"
      style={{
        position: "absolute",
        top: "100%",
        left: 0,
        right: 0,
        zIndex: 1050,
        maxHeight: "400px",
        overflowY: "auto",
        minWidth: "400px",
      }}
    >
      <div className="p-3">
        <h6 className="mb-3">Search Results</h6>

        {totalResults === 0 && searchQuery && (
          <div className="text-center py-3">
            <i className="bx bx-search font-size-24 text-muted"></i>
            <p className="text-muted mb-0">
              No results found for &quot;{searchQuery}&quot;
            </p>
          </div>
        )}

        {totalResults > 0 && (
          <div>
            {Object.entries(results).map(([entityType, items]) => {
              if (items.length === 0) return null;

              return (
                <div key={entityType} className="mb-3">
                  <div className="d-flex align-items-center mb-2">
                    <Badge color={getEntityColor(entityType)} className="me-2">
                      {items.length}
                    </Badge>
                    <h6 className="mb-0 text-capitalize">{entityType}</h6>
                  </div>

                  {items.slice(0, 3).map((item, index) => (
                    <Link
                      key={item._id || item.id || index}
                      to={getEntityLink(entityType, item)}
                      className="d-block p-2 rounded text-decoration-none text-dark hover-bg-light"
                      onClick={onClose}
                    >
                      <div className="d-flex align-items-center">
                        <i
                          className={`${getEntityIcon(
                            entityType
                          )} font-size-18 text-${getEntityColor(
                            entityType
                          )} me-2`}
                        ></i>
                        <div className="flex-grow-1">
                          <div className="fw-bold">
                            {getEntityTitle(entityType, item)}
                          </div>
                          {getEntitySubtitle(entityType, item) && (
                            <small className="text-muted">
                              {getEntitySubtitle(entityType, item)}
                            </small>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}

                  {items.length > 3 && (
                    <div className="text-center">
                      <small className="text-muted">
                        +{items.length - 3} more {entityType}
                      </small>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

SearchDropdown.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  searchQuery: PropTypes.string.isRequired,
  searchData: PropTypes.shape({
    companies: PropTypes.array,
    quittances: PropTypes.array,
    agencies: PropTypes.array,
    users: PropTypes.array,
    agents: PropTypes.array,
  }).isRequired,
};

export default SearchDropdown;
