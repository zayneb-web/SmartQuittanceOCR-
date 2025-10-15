// Frontend-only search service
// This service searches through existing data without making API calls

// Search through companies data
export const searchCompanies = (companies, query) => {
  if (!query || query.trim() === "") return [];

  const searchTerm = query.toLowerCase().trim();

  return companies.filter((company) => {
    return (
      company.nom?.toLowerCase().includes(searchTerm) ||
      company.code?.toLowerCase().includes(searchTerm) ||
      company.email?.toLowerCase().includes(searchTerm) ||
      company.adresse?.toLowerCase().includes(searchTerm) ||
      company.telephone?.toLowerCase().includes(searchTerm)
    );
  });
};

// Search through quittances data
export const searchQuittances = (quittances, query) => {
  if (!query || query.trim() === "") return [];

  const searchTerm = query.toLowerCase().trim();

  return quittances.filter((quittance) => {
    return (
      quittance.code_quittance?.toLowerCase().includes(searchTerm) ||
      quittance.numero_contrat?.toLowerCase().includes(searchTerm) ||
      quittance.beneficiaire?.toLowerCase().includes(searchTerm) ||
      quittance.company?.nom?.toLowerCase().includes(searchTerm) ||
      quittance.agence?.toLowerCase().includes(searchTerm) ||
      quittance.assurance?.toLowerCase().includes(searchTerm) ||
      quittance.souscripteur?.toLowerCase().includes(searchTerm) ||
      quittance.periode_assurance_debut?.toLowerCase().includes(searchTerm) ||
      quittance.periode_assurance_fin?.toLowerCase().includes(searchTerm)
    );
  });
};

// Search through agencies data
export const searchAgencies = (agencies, query) => {
  if (!query || query.trim() === "") return [];

  const searchTerm = query.toLowerCase().trim();

  return agencies.filter((agency) => {
    return (
      agency.name?.toLowerCase().includes(searchTerm) ||
      agency.code?.toLowerCase().includes(searchTerm) ||
      agency.contact?.email?.toLowerCase().includes(searchTerm) ||
      agency.contact?.telephone?.toLowerCase().includes(searchTerm) ||
      agency.adresse?.toLowerCase().includes(searchTerm)
    );
  });
};

// Search through users data
export const searchUsers = (users, query) => {
  if (!query || query.trim() === "") return [];

  const searchTerm = query.toLowerCase().trim();

  return users.filter((user) => {
    return (
      user.fullName?.toLowerCase().includes(searchTerm) ||
      user.name?.toLowerCase().includes(searchTerm) ||
      user.email?.toLowerCase().includes(searchTerm) ||
      user.role?.toLowerCase().includes(searchTerm) ||
      user.telephone?.toLowerCase().includes(searchTerm)
    );
  });
};

// Global search function that searches across all entity types
export const globalSearch = (data, query) => {
  if (!query || query.trim() === "") {
    return {
      companies: [],
      quittances: [],
      agencies: [],
      users: [],
    };
  }

  const searchTerm = query.toLowerCase().trim();
  const results = {
    companies: [],
    quittances: [],
    agencies: [],
    users: [],
  };

  // Search companies
  if (data.companies && Array.isArray(data.companies)) {
    results.companies = searchCompanies(data.companies, searchTerm);
  }

  // Search quittances
  if (data.quittances && Array.isArray(data.quittances)) {
    results.quittances = searchQuittances(data.quittances, searchTerm);
  }

  // Search agencies
  if (data.agencies && Array.isArray(data.agencies)) {
    results.agencies = searchAgencies(data.agencies, searchTerm);
  }

  // Search users
  if (data.users && Array.isArray(data.users)) {
    results.users = searchUsers(data.users, searchTerm);
  }

  return results;
};

// Helper function to get searchable data from Redux store
export const getSearchableData = (store) => {
  // This function should be called with the Redux store state
  // You can customize this based on your actual Redux structure
  return {
    companies: store.companies?.companies || [],
    quittances: store.quittances?.quittances || [],
    agencies: store.agencies?.agencies || [],
    users: store.users?.users || [],
  };
};
