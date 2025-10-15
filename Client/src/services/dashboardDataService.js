import { getAgents } from "../api/management";
import QuittanceService from "./quittanceService";

// Cache for dashboard data
let cachedData = {
  agents: null,
  quittances: null,
  lastFetch: null,
  cacheTimeout: 5 * 60 * 1000, // 5 minutes
};

// Check if cache is valid
const isCacheValid = () => {
  return (
    cachedData.lastFetch &&
    Date.now() - cachedData.lastFetch < cachedData.cacheTimeout
  );
};

// Fetch and cache agents data
export const getCachedAgents = async () => {
  if (isCacheValid() && cachedData.agents) {
    return cachedData.agents;
  }

  try {
    const response = await getAgents();
    const agents = response.data || [];
    cachedData.agents = agents;
    cachedData.lastFetch = Date.now();
    return agents;
  } catch (error) {
    console.error("Error fetching agents:", error);
    // Return empty array instead of throwing to prevent loading state
    return [];
  }
};

// Fetch and cache quittances data
export const getCachedQuittances = async () => {
  if (isCacheValid() && cachedData.quittances) {
    return cachedData.quittances;
  }

  try {
    const response = await QuittanceService.getQuittances(1, 100);
    const quittances = response.quittances || response.data || [];
    cachedData.quittances = quittances;
    cachedData.lastFetch = Date.now();
    return quittances;
  } catch (error) {
    console.error("Error fetching quittances:", error);
    // Return empty array instead of throwing to prevent loading state
    return [];
  }
};

// Clear cache
export const clearCache = () => {
  cachedData = {
    agents: null,
    quittances: null,
    lastFetch: null,
    cacheTimeout: 5 * 60 * 1000,
  };
};

// Get all dashboard data at once
export const getDashboardData = async () => {
  try {
    const [agents, quittances] = await Promise.all([
      getCachedAgents(),
      getCachedQuittances(),
    ]);

    return {
      agents,
      quittances,
    };
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return {
      agents: [],
      quittances: [],
    };
  }
};
