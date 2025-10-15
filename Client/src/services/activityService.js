import instance from "../api/axiosInstance";

const API_URL = "http://localhost:9000/api/activity";

export const activityService = {
  // Get all activities (for SUPER_ADMIN_ABSHORE and ADMIN_ABSHORE only)
  getAllActivities: async (page = 1, limit = 10, type = null) => {
    try {
      const params = { page, limit };
      if (type) {
        params.type = type;
      }

      const response = await instance.get(`${API_URL}/all`, {
        params,
      });
      return response.data;
    } catch (error) {
      console.log("All activities not available");
      // Return empty response instead of throwing error
      return { activities: [], pagination: null };
    }
  },

  getActivities: async (limit = 4, skip = 0) => {
    try {
      // Since the /activities endpoint doesn't exist, use getAllActivities for all users
      const page = Math.floor(skip / limit) + 1;
      const response = await instance.get(`${API_URL}/all`, {
        params: { page, limit },
      });
      return response.data.activities || [];
    } catch (error) {
      console.log("Activities not available");
      // Return empty array instead of throwing error
      return [];
    }
  },

  // Get activities by date range
  getActivitiesByDateRange: async (startDate, endDate) => {
    try {
      const response = await instance.get(`${API_URL}/activities/range`, {
        params: {
          startDate,
          endDate,
        },
      });
      return response.data;
    } catch (error) {
      console.log("Activities by date range not available");
      // Return empty response instead of throwing error
      return { activities: [], pagination: null };
    }
  },

  // Get activities for a specific user
  getUserActivities: async (userId, page = 1, limit = 10, type = null) => {
    try {
      const params = { page, limit };
      if (type) {
        params.type = type;
      }

      const response = await instance.get(
        `${API_URL}/user/${userId}/activities`,
        {
          params,
        }
      );
      return response.data;
    } catch (error) {
      console.log("User activities not available");
      // Return empty response instead of throwing error
      return { activities: [], pagination: null };
    }
  },
};
