import React, { useEffect, useState } from "react";

import {
  Row,
  Col,
  Card,
  CardBody,
  CardTitle,
  Spinner,
  Alert,
} from "reactstrap";
import { Link } from "react-router-dom";

import ApexRadial from "./ApexRadial";
import { getAllPayments } from "../../services/licenseService";

const MonthlyEarning = () => {
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [percentChange, setPercentChange] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getAllPayments()
      .then((res) => {
        console.log("Payments response:", res);
        const payments = res.data?.data?.data || [];
        const now = new Date();
        const thisMonth = now.getMonth();
        const thisYear = now.getFullYear();

        // Filter payments for this month
        const thisMonthPayments = payments.filter((p) => {
          const date = new Date(p.payment_date || p.createdAt);
          return (
            date.getMonth() === thisMonth && date.getFullYear() === thisYear
          );
        });

        // Filter payments for previous month
        const prevMonth = thisMonth === 0 ? 11 : thisMonth - 1;
        const prevYear = thisMonth === 0 ? thisYear - 1 : thisYear;
        const prevMonthPayments = payments.filter((p) => {
          const date = new Date(p.payment_date || p.createdAt);
          return (
            date.getMonth() === prevMonth && date.getFullYear() === prevYear
          );
        });

        // Sum amounts
        const thisMonthTotal = thisMonthPayments.reduce(
          (sum, p) => sum + parseFloat(p.amount || 0),
          0
        );
        const prevMonthTotal = prevMonthPayments.reduce(
          (sum, p) => sum + parseFloat(p.amount || 0),
          0
        );

        setMonthlyTotal(thisMonthTotal);

        // Calculate percent change
        let percent = 0;
        if (prevMonthTotal > 0) {
          percent = ((thisMonthTotal - prevMonthTotal) / prevMonthTotal) * 100;
        } else if (thisMonthTotal > 0) {
          percent = 100;
        }
        setPercentChange(percent);
      })
      .catch(() => setError("Failed to load payments"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <React.Fragment>
      {" "}
      <Card>
        <CardBody>
          <CardTitle className="mb-4">Monthly Earning</CardTitle>
          <Row>
            <Col sm="6">
              <p className="text-muted">This month</p>
              {loading ? (
                <Spinner color="primary" />
              ) : error ? (
                <Alert color="danger">{error}</Alert>
              ) : (
                <>
                  <h3>${monthlyTotal.toLocaleString()}</h3>
                  <p className="text-muted">
                    <span
                      className={
                        percentChange >= 0
                          ? "text-success me-2"
                          : "text-danger me-2"
                      }
                    >
                      {percentChange >= 0 ? " " : ""}
                      {percentChange.toFixed(1)}%{" "}
                      <i
                        className={`mdi mdi-arrow-${
                          percentChange >= 0 ? "up" : "down"
                        }`}
                      ></i>
                    </span>
                    From previous period
                  </p>
                </>
              )}
              <div className="mt-4">
                <Link
                  to=""
                  className="btn btn-primary waves-effect waves-light btn-sm"
                >
                  View More <i className="mdi mdi-arrow-right ms-1"></i>
                </Link>
              </div>
            </Col>
            <Col sm="6">
              <div className="mt-4 mt-sm-0">
                <ApexRadial
                  dataColors='["--bs-primary"]'
                  value={Math.abs(percentChange)}
                />
              </div>
            </Col>
          </Row>
        </CardBody>
      </Card>
    </React.Fragment>
  );
};

export default MonthlyEarning;
