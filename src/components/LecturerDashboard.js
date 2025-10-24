// src/components/LecturerDashboard.js
import React, { useEffect, useState } from "react";
import { Card, Row, Col, Table, Button, Alert, Spinner, Modal } from "react-bootstrap";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useNavigate } from "react-router-dom";
import "animate.css";

function LecturerDashboard({ user }) {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState([]);
  const [monitoring, setMonitoring] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Feedback modal
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [feedbackText, setFeedbackText] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Report details modal
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [reportDetails, setReportDetails] = useState(null);

  const navigate = useNavigate();

  // -------------------------------
  // Fetch dashboard data
  // -------------------------------
const fetchDashboardData = async () => {
  if (!user?.id) return;
  setLoading(true);
  setMessage("");

  try {
    // ✅ Fetch reports
    const reportsRes = await fetch("http://localhost:5001/api/lecturer/" + user.id + "/reports");
    if (!reportsRes.ok) throw new Error("Failed to fetch reports");
    const reportsData = await reportsRes.json();
    setReports(Array.isArray(reportsData) ? reportsData : []);

    // ✅ Fetch stats
    const statsRes = await fetch("http://localhost:5001/api/lecturer/" + user.id + "/stats");
    if (!statsRes.ok) throw new Error("Failed to fetch stats");
    const statsData = await statsRes.json();
    setStats(Array.isArray(statsData) ? statsData : []);

    // ✅ Fetch monitoring
    const monitoringRes = await fetch("http://localhost:5001/api/lecturer/" + user.id + "/monitoring");
    if (!monitoringRes.ok) throw new Error("Failed to fetch monitoring data");
    const monitoringData = await monitoringRes.json();
    setMonitoring(Array.isArray(monitoringData) ? monitoringData : []);

    // --- If any dataset is empty, populate with lightweight sample data for dev/demo
    const sampleReports = [
      { id: 1, week_of_reporting: "2025-W01", date_of_lecture: "2025-01-07", topic_taught: "Intro to Testing", students_present: 25, total_registered: 30, status: "approved", venue: "Room 101", scheduled_time: "09:00", course_name: "Software Engineering", course_code: "SE101", class_name: "SE-A", faculty_name: "Computer Science" },
      { id: 2, week_of_reporting: "2025-W02", date_of_lecture: "2025-01-14", topic_taught: "Databases", students_present: 22, total_registered: 30, status: "pending", venue: "Room 102", scheduled_time: "11:00", course_name: "Databases", course_code: "DB201", class_name: "DB-1", faculty_name: "Computer Science" }
    ];
    const sampleStats = [ { week: "2025-W01", count: 1 }, { week: "2025-W02", count: 1 } ];
    const sampleMonitoring = [ { student_id: 101, name: "Alice", reports_submitted: 2, attendance: 90, pending_reports: 0 } ];

    if ((Array.isArray(reportsData) && reportsData.length === 0) || !Array.isArray(reportsData)) setReports(sampleReports);
    if ((Array.isArray(statsData) && statsData.length === 0) || !Array.isArray(statsData)) setStats(sampleStats);
    if ((Array.isArray(monitoringData) && monitoringData.length === 0) || !Array.isArray(monitoringData)) setMonitoring(sampleMonitoring);
  } catch (err) {
    console.error("❌ Error fetching lecturer dashboard data:", err);
    setMessage("❌ Failed to load dashboard data: " + err.message);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchDashboardData();
  }, [user?.id]);

  // -------------------------------
  // Status badge
  // -------------------------------
  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return <span className="badge bg-warning text-dark">{status}</span>;
      case "approved":
        return <span className="badge bg-success">{status}</span>;
      case "rejected":
        return <span className="badge bg-danger">{status}</span>;
      default:
        return <span className="badge bg-secondary">{status || "N/A"}</span>;
    }
  };

  // -------------------------------
  // Open feedback modal
  // -------------------------------
  const openFeedbackModal = (reportId) => {
    setSelectedReportId(reportId);
    setFeedbackText("");
    setShowFeedbackModal(true);
  };

  // -------------------------------
  // Submit feedback
  // -------------------------------
  const handleFeedbackSubmit = async () => {
    if (!feedbackText.trim()) return;
    setSubmittingFeedback(true);

    try {
      const res = await fetch("http://localhost:5001/api/reports/" + selectedReportId + "/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lecturer_id: user.id, feedback: feedbackText }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("✅ Feedback submitted for report " + selectedReportId);
        fetchDashboardData();
      } else {
        setMessage("❌ " + (data.message || "Error submitting feedback"));
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Server error while submitting feedback.");
    } finally {
      setSubmittingFeedback(false);
      setShowFeedbackModal(false);
    }
  };

  // -------------------------------
  // Open report details modal
  // -------------------------------
  const openDetailsModal = (report) => {
    setReportDetails(report);
    setShowDetailsModal(true);
  };

  // -------------------------------
  // Loading spinner
  // -------------------------------
  if (loading) {
    return (
      <div className="text-center mt-5 text-muted">
        <Spinner animation="border" variant="primary" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  // -------------------------------
  // Render
  // -------------------------------
  return (
    <div className="container mt-4 animate_animated animate_fadeIn">
      <h2 className="mb-4 text-primary">Lecturer Dashboard - {user.name}</h2>

      {message && <Alert variant={message.startsWith("✅") ? "success" : "danger"}>{message}</Alert>}

      {/* Action Buttons */}
      <div className="mb-4 d-flex flex-wrap gap-2">
        <Button variant="success" onClick={() => navigate("/submit-report")}>Submit Report</Button>
        <Button variant="secondary" onClick={() => navigate("/dashboard")}>View Reports</Button>
      </div>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center shadow-sm p-3 mb-3 bg-white rounded">
            <Card.Body>
              <Card.Title>Total Reports</Card.Title>
              <Card.Text>{reports.length}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center shadow-sm p-3 mb-3 bg-white rounded">
            <Card.Body>
              <Card.Title>Pending Reports</Card.Title>
              <Card.Text>{reports.filter((r) => r.status === "pending").length}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center shadow-sm p-3 mb-3 bg-white rounded">
            <Card.Body>
              <Card.Title>Approved Reports</Card.Title>
              <Card.Text>{reports.filter((r) => r.status === "approved").length}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Reports Table */}
      <h4 className="mt-4 mb-2">Submitted Reports</h4>
      {reports.length === 0 ? (
        <Alert variant="light" className="text-center">No reports submitted yet.</Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>ID</th>
              <th>Week</th>
              <th>Date</th>
              <th>Topic</th>
              <th>Students Present</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((report) => (
              <tr key={report.id}>
                <td>{report.id}</td>
                <td>{report.week_of_reporting}</td>
                <td>{report.date_of_lecture}</td>
                <td>{report.topic_taught}</td>
                <td>{report.students_present}</td>
                <td>{getStatusBadge(report.status)}</td>
                <td>
                  <Button size="sm" variant="info" onClick={() => openFeedbackModal(report.id)}>Feedback</Button>{" "}
                  <Button size="sm" variant="secondary" onClick={() => openDetailsModal(report)}>View</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {/* Feedback Modal */}
      <Modal show={showFeedbackModal} onHide={() => setShowFeedbackModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Submit Feedback</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <textarea
            className="form-control"
            rows={4}
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            placeholder="Enter feedback here..."
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowFeedbackModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleFeedbackSubmit} disabled={submittingFeedback}>
            {submittingFeedback ? "Submitting..." : "Submit Feedback"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Report Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Report Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {reportDetails ? (
            <div>
              <p><strong>ID:</strong> {reportDetails.id}</p>
              <p><strong>Week:</strong> {reportDetails.week_of_reporting}</p>
              <p><strong>Date:</strong> {reportDetails.date_of_lecture}</p>
              <p><strong>Topic:</strong> {reportDetails.topic_taught}</p>
              <p><strong>Students Present:</strong> {reportDetails.students_present}</p>
              <p><strong>Total Registered:</strong> {reportDetails.total_registered}</p>
              <p><strong>Status:</strong> {reportDetails.status}</p>
              <p><strong>Feedback:</strong> {reportDetails.feedback || "No feedback yet"}</p>
              <p><strong>Venue:</strong> {reportDetails.venue}</p>
              <p><strong>Scheduled Time:</strong> {reportDetails.scheduled_time}</p>
              <p><strong>Course:</strong> {reportDetails.course_name} ({reportDetails.course_code})</p>
              <p><strong>Class:</strong> {reportDetails.class_name}</p>
              <p><strong>Faculty:</strong> {reportDetails.faculty_name}</p>
            </div>
          ) : <p>No details available.</p>}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>Close</Button>
        </Modal.Footer>
      </Modal>

      {/* Monitoring Table */}
      <h4 className="mt-5 mb-3">Monitoring</h4>
      {monitoring.length === 0 ? (
        <Alert variant="light" className="text-center">No monitoring data available yet.</Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Reports Submitted</th>
              <th>Attendance</th>
              <th>Pending Reports</th>
            </tr>
          </thead>
          <tbody>
            {monitoring.map((student) => (
              <tr key={student.student_id}>
                <td>{student.student_id}</td>
                <td>{student.name}</td>
                <td>{student.reports_submitted}</td>
                <td>{student.attendance}%</td>
                <td>{student.pending_reports}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {/* Submission Trend Chart */}
      <h4 className="mt-5 mb-3">Submission Trend</h4>
      {stats.length === 0 ? (
        <Alert variant="light" className="text-center">No chart data available yet.</Alert>
      ) : (
        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={stats}>
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#007bff" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default LecturerDashboard;