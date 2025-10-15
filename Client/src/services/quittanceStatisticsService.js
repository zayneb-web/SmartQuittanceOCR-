import instance from "../api/axiosInstance";
import { getUserRole } from "../utils/permissions";

const API_URL = "http://127.0.0.1:9000/api";

class QuittanceStatisticsService {
  // Get quittance statistics
  static async getQuittanceStatistics(period = "Month") {
    try {
      const userRole = getUserRole();

      // Calculate date range based on period
      const { startDate, endDate } = this.getDateRange(period);

      // Build query parameters
      const params = {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        limit: 1000, // Get more data for statistics
      };

      let endpoint = `${API_URL}/quittances`;

      // For admin users, use the admin endpoint to get all quittances
      if (userRole === "SUPER_ADMIN_ABSHORE" || userRole === "ADMIN_ABSHORE") {
        endpoint = `${API_URL}/quittances/admin/all`;
      }

      const response = await instance.get(endpoint, { params });
      const quittances = response.data.quittances || [];

      // Calculate statistics
      const statistics = this.calculateStatistics(quittances, period);

      return {
        success: true,
        statistics,
        period,
        totalQuittances: quittances.length,
        dateRange: { startDate, endDate },
      };
    } catch (error) {
      console.error("Error fetching quittance statistics:", error);
      throw error;
    }
  }

  // Calculate date range based on period
  static getDateRange(period) {
    const endDate = new Date();
    let startDate = new Date();

    switch (period) {
      case "Week":
        startDate.setDate(endDate.getDate() - 7);
        break;
      case "Month":
        startDate.setMonth(endDate.getMonth() - 1);
        break;
      case "Year":
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(endDate.getMonth() - 1);
    }

    return { startDate, endDate };
  }

  // Calculate statistics from quittance data
  static calculateStatistics(quittances, period) {
    const now = new Date();
    const { startDate } = this.getDateRange(period);

    // Filter quittances by date range
    const filteredQuittances = quittances.filter((quittance) => {
      const uploadDate = new Date(quittance.uploadedAt);
      return uploadDate >= startDate && uploadDate <= now;
    });

    // Status statistics
    const statusStats = this.calculateStatusStatistics(filteredQuittances);

    // Financial statistics
    const financialStats =
      this.calculateFinancialStatistics(filteredQuittances);

    // Time-based statistics
    const timeStats = this.calculateTimeStatistics(filteredQuittances, period);

    // Company statistics
    const companyStats = this.calculateCompanyStatistics(filteredQuittances);

    return {
      status: statusStats,
      financial: financialStats,
      time: timeStats,
      company: companyStats,
      total: filteredQuittances.length,
    };
  }

  // Calculate status-based statistics
  static calculateStatusStatistics(quittances) {
    const statusCounts = {
      processed: 0,
      validated: 0,
      completed: 0,
      processing: 0,
      failed: 0,
    };

    quittances.forEach((quittance) => {
      const status = quittance.status || "unknown";
      if (statusCounts.hasOwnProperty(status)) {
        statusCounts[status]++;
      }
    });

    const total = quittances.length;

    return {
      counts: statusCounts,
      percentages: {
        processed:
          total > 0 ? Math.round((statusCounts.processed / total) * 100) : 0,
        validated:
          total > 0 ? Math.round((statusCounts.validated / total) * 100) : 0,
        completed:
          total > 0 ? Math.round((statusCounts.completed / total) * 100) : 0,
        processing:
          total > 0 ? Math.round((statusCounts.processing / total) * 100) : 0,
        failed: total > 0 ? Math.round((statusCounts.failed / total) * 100) : 0,
      },
    };
  }

  // Calculate financial statistics
  static calculateFinancialStatistics(quittances) {
    let totalPremium = 0;
    let totalCount = 0;
    const currencyStats = {};

    quittances.forEach((quittance) => {
      if (quittance.prime_totale && !isNaN(quittance.prime_totale)) {
        totalPremium += parseFloat(quittance.prime_totale);
        totalCount++;

        const currency = quittance.devise || "dinar";
        if (!currencyStats[currency]) {
          currencyStats[currency] = { count: 0, total: 0 };
        }
        currencyStats[currency].count++;
        currencyStats[currency].total += parseFloat(quittance.prime_totale);
      }
    });

    return {
      totalPremium: Math.round(totalPremium * 100) / 100,
      averagePremium:
        totalCount > 0
          ? Math.round((totalPremium / totalCount) * 100) / 100
          : 0,
      totalCount,
      currencyBreakdown: currencyStats,
    };
  }

  // Calculate time-based statistics
  static calculateTimeStatistics(quittances, period) {
    const timeStats = {
      daily: {},
      weekly: {},
      monthly: {},
    };

    quittances.forEach((quittance) => {
      const date = new Date(quittance.uploadedAt);

      // Daily stats
      const dayKey = date.toISOString().split("T")[0];
      timeStats.daily[dayKey] = (timeStats.daily[dayKey] || 0) + 1;

      // Weekly stats
      const weekKey = this.getWeekKey(date);
      timeStats.weekly[weekKey] = (timeStats.weekly[weekKey] || 0) + 1;

      // Monthly stats
      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;
      timeStats.monthly[monthKey] = (timeStats.monthly[monthKey] || 0) + 1;
    });

    return timeStats;
  }

  // Calculate company statistics
  static calculateCompanyStatistics(quittances) {
    const companyStats = {};
    let noCompanyCount = 0;

    quittances.forEach((quittance) => {
      const companyName = this.getCompanyName(quittance);
      if (companyName === "N/A") {
        noCompanyCount++;
      } else {
        if (!companyStats[companyName]) {
          companyStats[companyName] = 0;
        }
        companyStats[companyName]++;
      }
    });

    return {
      byCompany: companyStats,
      noCompanyCount,
      totalCompanies: Object.keys(companyStats).length,
    };
  }

  // Helper function to get company name
  static getCompanyName(quittance) {
    if (!quittance) return "N/A";

    const paths = [
      "companyId.nom",
      "companyId.name",
      "company.nom",
      "company.name",
    ];

    for (const path of paths) {
      const value = path.split(".").reduce((obj, key) => obj?.[key], quittance);
      if (value && value !== "N/A") {
        return value;
      }
    }

    return "N/A";
  }

  // Helper function to get week key
  static getWeekKey(date) {
    const year = date.getFullYear();
    const week = this.getWeekNumber(date);
    return `${year}-W${String(week).padStart(2, "0")}`;
  }

  // Helper function to get week number
  static getWeekNumber(date) {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  }

  // Get chart data for visualization
  static async getChartData(period = "Month") {
    try {
      const statistics = await this.getQuittanceStatistics(period);

      console.log("🔍 Statistics received:", statistics);

      // Check if statistics and its properties exist
      if (!statistics || !statistics.statistics) {
        throw new Error("Invalid statistics data received");
      }

      const stats = statistics.statistics;

      // Ensure all required properties exist
      if (!stats.status || !stats.financial || !stats.time || !stats.company) {
        console.error("Missing required statistics properties:", {
          status: !!stats.status,
          financial: !!stats.financial,
          time: !!stats.time,
          company: !!stats.company,
        });
        throw new Error("Incomplete statistics data");
      }

      // Prepare data for charts
      const chartData = {
        statusChart: this.prepareStatusChartData(stats.status),
        timeChart: this.prepareTimeChartData(stats.time, period),
        companyChart: this.prepareCompanyChartData(stats.company),
        financialChart: this.prepareFinancialChartData(stats.financial),
      };

      return {
        success: true,
        chartData,
        statistics: stats,
      };
    } catch (error) {
      console.error("Error getting chart data:", error);
      throw error;
    }
  }

  // Prepare status chart data
  static prepareStatusChartData(statusStats) {
    return {
      labels: Object.keys(statusStats.counts),
      datasets: [
        {
          label: "Quittances by Status",
          data: Object.values(statusStats.counts),
          backgroundColor: [
            "#28a745", // processed - green
            "#007bff", // validated - blue
            "#17a2b8", // completed - teal
            "#ffc107", // processing - yellow
            "#dc3545", // failed - red
          ],
        },
      ],
    };
  }

  // Prepare time chart data
  static prepareTimeChartData(timeStats, period) {
    let labels = [];
    let data = [];

    if (period === "Week") {
      // Daily data for week
      const sortedDays = Object.keys(timeStats.daily).sort();
      labels = sortedDays.map((day) => new Date(day).toLocaleDateString());
      data = sortedDays.map((day) => timeStats.daily[day]);
    } else if (period === "Month") {
      // Weekly data for month
      const sortedWeeks = Object.keys(timeStats.weekly).sort();
      labels = sortedWeeks.map((week) => `Week ${week.split("-W")[1]}`);
      data = sortedWeeks.map((week) => timeStats.weekly[week]);
    } else {
      // Monthly data for year
      const sortedMonths = Object.keys(timeStats.monthly).sort();
      labels = sortedMonths.map((month) => {
        const [year, monthNum] = month.split("-");
        return new Date(year, monthNum - 1).toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        });
      });
      data = sortedMonths.map((month) => timeStats.monthly[month]);
    }

    return {
      labels,
      datasets: [
        {
          label: "Quittances Over Time",
          data,
          borderColor: "#007bff",
          backgroundColor: "rgba(0, 123, 255, 0.1)",
          fill: true,
        },
      ],
    };
  }

  // Prepare company chart data
  static prepareCompanyChartData(companyStats) {
    const sortedCompanies = Object.entries(companyStats.byCompany)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10); // Top 10 companies

    return {
      labels: sortedCompanies.map(([name]) => name),
      datasets: [
        {
          label: "Quittances by Company",
          data: sortedCompanies.map(([, count]) => count),
          backgroundColor: "#17a2b8",
        },
      ],
    };
  }

  // Prepare financial chart data
  static prepareFinancialChartData(financialStats) {
    return {
      labels: Object.keys(financialStats.currencyBreakdown),
      datasets: [
        {
          label: "Total Premium by Currency",
          data: Object.values(financialStats.currencyBreakdown).map(
            (stat) => stat.total
          ),
          backgroundColor: "#28a745",
        },
      ],
    };
  }
}

export default QuittanceStatisticsService;
