import instance from "../api/axiosInstance";

const API_URL = "http://localhost:9000/api";

export const statisticsService = {
  // Get all statistics
  getStatistics: async () => {
    try {
      const response = await instance.get(`${API_URL}/statistics`);
      return response.data;
    } catch (error) {
      console.error("Error fetching statistics:", error);
      throw error;
    }
  },

  // Get statistics by date range
  getStatisticsByDateRange: async (startDate, endDate) => {
    try {
      const response = await instance.get(`${API_URL}/statistics/range`, {
        params: {
          startDate,
          endDate,
        },
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching statistics by date range:", error);
      throw error;
    }
  },
};
