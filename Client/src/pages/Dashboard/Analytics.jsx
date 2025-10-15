import { useState } from "react";
import {
  Row,
  Col,
  Card,
  CardBody,
  CardTitle,
  FormGroup,
  Label,
  Input,
  Button,
  Spinner,
  Alert,
} from "reactstrap";
import { statisticsService } from "../../services/statisticsService";

const Analytics = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dateError, setDateError] = useState(null);
  const [stats, setStats] = useState({
    companies: 0,
    users: 0,
    agencies: 0,
  });
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
  });

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear date error when user changes dates
    setDateError(null);

    // Validate date range
    if (name === "endDate" && dateRange.startDate && value) {
      if (new Date(value) < new Date(dateRange.startDate)) {
        setDateError(
          "La date de fin ne peut pas être antérieure à la date de début"
        );
      }
    } else if (name === "startDate" && dateRange.endDate && value) {
      if (new Date(dateRange.endDate) < new Date(value)) {
        setDateError(
          "La date de fin ne peut pas être antérieure à la date de début"
        );
      }
    }
  };

  const generateInsights = async () => {
    // Validate date range before proceeding
    if (dateRange.startDate && dateRange.endDate) {
      if (new Date(dateRange.endDate) < new Date(dateRange.startDate)) {
        setDateError(
          "La date de fin ne peut pas être antérieure à la date de début"
        );
        return;
      }
    }

    setLoading(true);
    setError(null);
    setDateError(null);

    try {
      let data;
      if (dateRange.startDate && dateRange.endDate) {
        data = await statisticsService.getStatisticsByDateRange(
          dateRange.startDate,
          dateRange.endDate
        );
      } else {
        data = await statisticsService.getStatistics();
      }

      const newInsights = analyzeData({
        companies: { description: data.companies.toString() },
        users: { description: data.users.toString() },
        agencies: { description: data.agencies.toString() },
      });
      setInsights(newInsights);
    } catch (err) {
      setError("Failed to generate insights");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const analyzeData = (data) => {
    const insights = [];

    try {
      // Extract numbers from descriptions
      const companies = parseInt(
        data.companies?.description?.replace(/[^0-9]/g, "") || "0"
      );
      const users = parseInt(
        data.users?.description?.replace(/[^0-9]/g, "") || "0"
      );
      const agencies = parseInt(
        data.agencies?.description?.replace(/[^0-9]/g, "") || "0"
      );

      setStats({ companies, users, agencies });

      // Calculate ratios and insights
      const userPerCompany = companies > 0 ? (users / companies).toFixed(2) : 0;
      const agencyPerCompany =
        companies > 0 ? (agencies / companies).toFixed(2) : 0;
      const userPerAgency = agencies > 0 ? (users / agencies).toFixed(2) : 0;

      // Add insights
      insights.push(`Total Companies: ${companies.toLocaleString()}`);
      insights.push(`Total Users: ${users.toLocaleString()}`);
      insights.push(`Total Agencies: ${agencies.toLocaleString()}`);

      // Add ratio insights
      insights.push(`Average Users per Company: ${userPerCompany}`);
      insights.push(`Average Agencies per Company: ${agencyPerCompany}`);
      insights.push(`Average Users per Agency: ${userPerAgency}`);

      // Add growth insights
      if (companies > 0 && users > 0) {
        const userCompanyRatio = (users / companies).toFixed(2);
        if (userCompanyRatio > 10) {
          insights.push("High user engagement per company detected");
        } else if (userCompanyRatio < 5) {
          insights.push(
            "Low user engagement per company - might need marketing focus"
          );
        }
      }

      // Add distribution insights
      if (agencies > 0) {
        const agencyCoverage = ((agencies / companies) * 100).toFixed(1);
        insights.push(
          `Agency coverage: ${agencyCoverage}% of companies have agencies`
        );
      }

      // Add recommendations
      if (userPerAgency < 5) {
        insights.push(
          "Recommendation: Consider increasing user engagement per agency"
        );
      }
      if (agencyPerCompany < 0.5) {
        insights.push("Recommendation: Potential for agency expansion");
      }
    } catch (err) {
      console.error("Error analyzing data:", err);
      return ["Error analyzing data. Please check your data format."];
    }

    return insights;
  };

  return (
    <Card>
      <CardBody>
        <div className="text-center mb-3">
          <div className="avatar-sm mx-auto mb-2">
            <span className="avatar-title rounded-circle bg-primary bg-primary-subtle font-size-24">
              <i className="mdi mdi-chart-line text-primary"></i>
            </span>
          </div>
          <CardTitle className="mb-2">Business Analytics</CardTitle>
          <p className="text-muted mb-3 pt-4 pb-5">
            Select a date range and click <b>Analyze Period</b> to see insights
          </p>
        </div>
        <FormGroup>
          <Row>
            <Col md="6" xs="12" className="mb-4">
              <Label for="startDate">Start Date</Label>
              <Input
                type="date"
                name="startDate"
                id="startDate"
                value={dateRange.startDate}
                onChange={handleDateChange}
                max={dateRange.endDate || undefined}
              />
            </Col>
            <Col md="6" xs="12" className="mb-4">
              <Label for="endDate">End Date</Label>
              <Input
                type="date"
                name="endDate"
                id="endDate"
                value={dateRange.endDate}
                onChange={handleDateChange}
                min={dateRange.startDate || undefined}
              />
            </Col>
          </Row>

          {dateError && (
            <Alert color="danger" className="mb-3">
              <i className="bx bx-error-circle me-2"></i>
              {dateError}
            </Alert>
          )}

          <Row className="mt-3">
            <Col
              xs="12"
              className="d-flex justify-content-center mb-4 pt-2 pb-2"
            >
              <Button
                color="primary"
                onClick={generateInsights}
                style={{ minWidth: 180 }}
                disabled={dateError !== null}
              >
                Analyze Period
              </Button>
            </Col>
          </Row>
          {loading ? (
            <div className="text-center">
              <Spinner color="primary" />
              <p className="mt-2">Analyzing business data...</p>
            </div>
          ) : error ? (
            <Alert color="danger">{error}</Alert>
          ) : (
            <>
              {insights.length > 0 ? (
                <div className="ai-insights">
                  <Row className="mb-4">
                    <Col md="4">
                      <div className="text-center p-3 border rounded">
                        <h3>{stats.companies.toLocaleString()}</h3>
                        <p className="text-muted mb-0">Companies</p>
                      </div>
                    </Col>
                    <Col md="4">
                      <div className="text-center p-3 border rounded">
                        <h3>{stats.users.toLocaleString()}</h3>
                        <p className="text-muted mb-0">Users</p>
                      </div>
                    </Col>
                    <Col md="4">
                      <div className="text-center p-3 border rounded">
                        <h3>{stats.agencies.toLocaleString()}</h3>
                        <p className="text-muted mb-0">Agencies</p>
                      </div>
                    </Col>
                  </Row>

                  <div className="mt-4">
                    <h5 className="mb-3">Key Insights</h5>
                    {insights.map((insight, index) => (
                      <div key={index} className="mb-3">
                        <p className="text-muted mb-0">{insight}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-muted mb-3">
                    Select a date range and click &quot;Analyze Period&quot; to
                    see insights
                  </p>
                </div>
              )}
            </>
          )}
        </FormGroup>
      </CardBody>
    </Card>
  );
};

export default Analytics;
