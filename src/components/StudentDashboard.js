  // src/components/StudentDashboard.js
  import React, { useEffect, useState } from "react";
  import { Card, Row, Col, Table, Alert, Spinner } from "react-bootstrap";
  import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
  import "animate.css";

  function StudentDashboard({ user }) {
    const [reports, setReports] = useState([]);
    const [reportStats, setReportStats] = useState([]);
    const [ratings, setRatings] = useState({}); // { reportId: rating }
    const [message, setMessage] = useState("");
    const [submittingRating, setSubmittingRating] = useState({});
    const [hoverRating, setHoverRating] = useState({});
    const [loading, setLoading] = useState(true);
    const [demoMode, setDemoMode] = useState(false);

    useEffect(() => {
      const fetchData = async () => {
        setLoading(true);
        try {
          // Reports
          let reportsData = [];
          try {
            const reportsRes = await fetch(`http://localhost:5001/api/students/${user.id}/reports`);
            reportsData = await reportsRes.json();
          } catch (err) {
            // leave reportsData empty so fallback applies
            reportsData = [];
          }
          console.log('[StudentDashboard] reportsData (raw):', reportsData);
          setReports(Array.isArray(reportsData) ? reportsData : []);

          // Ratings
          let ratingsData = {};
          try {
            const ratingsRes = await fetch(`http://localhost:5001/api/students/${user.id}/ratings`);
            ratingsData = await ratingsRes.json();
          } catch (err) {
            ratingsData = {};
          }
          if (ratingsData && typeof ratingsData === "object") setRatings(ratingsData);

          // Stats
          const statsRes = await fetch(`http://localhost:5001/api/students/${user.id}/stats`);
          const statsData = await statsRes.json();
          setReportStats(Array.isArray(statsData) ? statsData : []);

          // fallback sample data for empty responses during development
          const sampleReports = [
            { id: 11, week_of_reporting: "2025-W01", date_of_lecture: "2025-01-07", topic_taught: "Intro to React", status: "approved" },
            { id: 12, week_of_reporting: "2025-W02", date_of_lecture: "2025-01-14", topic_taught: "State & Props", status: "pending" },
            { id: 13, week_of_reporting: "2025-W03", date_of_lecture: "2025-01-21", topic_taught: "Hooks", status: "approved" }
          ];
          const sampleStats = [{ week: "2025-W01", count: 1 }, { week: "2025-W02", count: 1 }, { week: "2025-W03", count: 1 }];

          // If no real data, use sample and enable demoMode so interactions work locally
          const usedSample = (!Array.isArray(reportsData) || reportsData.length === 0) ;
          if (usedSample) {
            console.log('[StudentDashboard] using sample demo data');
            setReports(sampleReports);
            setReportStats(sampleStats);
            // preset some ratings for demo
            setRatings({ 11: 4, 12: 0, 13: 5 });
            setDemoMode(true);
          }
          console.log('[StudentDashboard] demoMode=', demoMode, 'reports length=', (Array.isArray(reportsData) ? reportsData.length : 0));
        } catch (err) {
          console.error("Error fetching student data:", err);
          setMessage("❌ Failed to load data. Please try again later.");
        } finally {
          setLoading(false);
        }
      };

      fetchData();
  }, [user?.id]);

    const handleRate = async (reportId, rating) => {
      if (submittingRating[reportId]) return;
      setSubmittingRating(prev => ({ ...prev, [reportId]: true }));

      try {
        // In demo mode update locally without calling backend
        if (demoMode) {
          setRatings(prev => ({ ...prev, [reportId]: rating }));
          setMessage(`✅ (demo) Rating ${rating}/5 recorded for report ${reportId}`);
          // reset submitting flag for this report
          setSubmittingRating(prev => ({ ...prev, [reportId]: false }));
          return;
        }
        const res = await fetch(
          `http://localhost:5001/api/students/${user.id}/rate/${reportId}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ rating }),
          }
        );
        const data = await res.json();
        if (res.ok) {
          setRatings(prev => ({ ...prev, [reportId]: rating }));
          setMessage(`✅ Rating ${rating}/5 submitted for report ${reportId}`);
        } else {
          setMessage(`❌ ${data.message || "Error submitting rating"}`);
        }
      } catch (err) {
        console.error("Error rating report:", err);
        setMessage("❌ Server error while submitting rating.");
      } finally {
        setSubmittingRating(prev => ({ ...prev, [reportId]: false }));
      }
    };

    const renderStars = reportId => {
      const currentRating = ratings[reportId] || 0;
      const hover = hoverRating[reportId] || 0;
      return Array.from({ length: 5 }, (_, i) => {
        const starValue = i + 1;
        return (
          <span
            key={starValue}
            onClick={() => handleRate(reportId, starValue)}
            onMouseEnter={() => setHoverRating(prev => ({ ...prev, [reportId]: starValue }))}
            onMouseLeave={() => setHoverRating(prev => ({ ...prev, [reportId]: 0 }))}
            style={{
              cursor: submittingRating[reportId] ? "not-allowed" : "pointer",
              color: starValue <= (hover || currentRating) ? "#ffc107" : "#e4e5e9",
              fontSize: "1.2rem",
              marginRight: "4px",
              transition: "color 0.2s",
            }}
          >
            ★
          </span>
        );
      });
    };

    if (loading) {
      return (
        <div className="container mt-5 text-center">
          <Spinner animation="border" variant="success" />
          <p>Loading your dashboard...</p>
        </div>
      );
    }

    return (
      <div className="container mt-4 animate__animated animate__fadeIn">
        <h2 className="mb-4 text-success">Welcome, {user.name}</h2>

        {message && <Alert variant={message.startsWith("✅") ? "success" : "danger"}>{message}</Alert>}

        {/* Summary */}
        <Row className="mb-4">
          <Col md={12}>
            <Card className="text-center shadow-sm p-3 mb-3 bg-white rounded">
              <Card.Body>
                <Card.Title>Reports Assigned</Card.Title>
                <Card.Text>{reports.length}</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Reports Table */}
        <h4 className="mt-4 mb-2">My Reports</h4>
        {reports.length === 0 ? (
          <Alert variant="light" className="text-center">No reports available yet.</Alert>
        ) : (
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>ID</th>
                <th>Week</th>
                <th>Date</th>
                <th>Topic</th>
                <th>Status</th>
                <th>Rate</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(report => (
                <tr key={report.id}>
                  <td>{report.id}</td>
                  <td>{report.week_of_reporting}</td>
                  <td>{report.date_of_lecture}</td>
                  <td>{report.topic_taught}</td>
                  <td>{report.status}</td>
                  <td>{renderStars(report.id)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}

        {/* Stats Chart */}
        <h4 className="mt-5 mb-3">Reports Over Time</h4>
        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={reportStats}>
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#28a745" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  export default StudentDashboard;