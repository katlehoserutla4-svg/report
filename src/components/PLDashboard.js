// src/components/PLDashboard.js
import React, { useEffect, useState } from "react";
import { Card, Row, Col, Table, Button, Modal, Form } from "react-bootstrap";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import "animate.css";

function PLDashboard({ user }) {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState([]);
  const [programStats, setProgramStats] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1️⃣ Fetch all reports for this PL
        const reportsRes = await fetch(`http://localhost:5001/api/reports/pl/${user.id}`);
        const reportsData = await reportsRes.json();
        setReports(Array.isArray(reportsData) ? reportsData : []);

        // 2️⃣ Fetch weekly stats for charts
        const statsRes = await fetch(`http://localhost:5001/api/reports/pl/${user.id}/stats`);
        const statsData = await statsRes.json();
        setStats(Array.isArray(statsData) ? statsData : []);

        // 3️⃣ Fetch program-wise stats
        const progRes = await fetch(`http://localhost:5001/api/reports/pl/${user.id}/program-stats`);
        const progData = await progRes.json();
        setProgramStats(Array.isArray(progData) ? progData : []);
        // Fallback sample data for dev when backend returns empty
        const sampleReports = [
          { id: 101, course_name: "Software Engineering", course_code: "SE101", class_name: "SE-A", lecturer_name: "Dr. A", week_of_reporting: "2025-W01", students_present: 20, total_registered: 30, topic_taught: "Intro" },
          { id: 102, course_name: "Databases", course_code: "DB201", class_name: "DB-1", lecturer_name: "Dr. B", week_of_reporting: "2025-W02", students_present: 18, total_registered: 28, topic_taught: "SQL Basics" }
        ];
        const sampleStats = [{ week: "2025-W01", count: 1 }, { week: "2025-W02", count: 1 }];
        const sampleProgramStats = [{ program_name: "Computer Science", total_reports: 2 }];

        if (!Array.isArray(reportsData) || reportsData.length === 0) setReports(sampleReports);
        if (!Array.isArray(statsData) || statsData.length === 0) setStats(sampleStats);
        if (!Array.isArray(progData) || progData.length === 0) setProgramStats(sampleProgramStats);
      } catch (err) {
        console.error("❌ Failed to fetch PL dashboard data:", err);
      }
    };

    fetchData();
  }, [user.id]);

  return (
    <div className="container mt-4 animate_animated animate_fadeIn">
      <h2 className="mb-4 text-primary">PL Dashboard - {user.name}</h2>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center shadow-sm p-3 mb-3 bg-white rounded animate_animated animate_fadeInUp">
            <Card.Body>
              <Card.Title>Total Reports</Card.Title>
              <Card.Text>{reports.length}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm p-3 mb-3 bg-white rounded animate_animated animate_fadeInUp">
            <Card.Body>
              <Card.Title>Total Students Present</Card.Title>
              <Card.Text>
                {reports.reduce((sum, r) => sum + Number(r.students_present || 0), 0)}
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm p-3 mb-3 bg-white rounded animate_animated animate_fadeInUp">
            <Card.Body>
              <Card.Title>Total Registered</Card.Title>
              <Card.Text>
                {reports.reduce((sum, r) => sum + Number(r.total_registered || 0), 0)}
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm p-3 mb-3 bg-white rounded animate_animated animate_fadeInUp">
            <Card.Body>
              <Card.Title>Total Classes Reported</Card.Title>
              <Card.Text>{new Set(reports.map(r => r.class_id)).size}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Program-wise Table */}
      <h4 className="mt-4 mb-2">Program Reports Overview</h4>
      <Table striped bordered hover responsive className="animate_animated animate_fadeInUp">
        <thead>
          <tr>
            <th>Program</th>
            <th>Total Reports</th>
          </tr>
        </thead>
        <tbody>
          {programStats.length > 0 ? (
            programStats.map((prog) => (
              <tr key={prog.program_name}>
                <td>{prog.program_name}</td>
                <td>{prog.total_reports}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="2" className="text-center">No program data available</td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* Reports list for PL */}
      <h4 className="mt-5 mb-2">Reports</h4>
      <Table striped bordered hover responsive className="animate_animated animate_fadeInUp">
        <thead>
          <tr>
            <th>ID</th>
            <th>Course</th>
            <th>Class</th>
            <th>Lecturer</th>
            <th>Week</th>
            <th>Students Present</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reports.length > 0 ? (
            reports.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.course_name}</td>
                <td>{r.class_name}</td>
                <td>{r.lecturer_name}</td>
                <td>{r.week_of_reporting}</td>
                <td>{r.students_present}</td>
                <td>
                  <Button size="sm" variant="primary" onClick={() => { setSelectedReport(r); setFeedbackText(r.feedback || ""); setShowReportModal(true); }}>
                    View
                  </Button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="text-center">No reports available</td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* Report View Modal */}
      <Modal show={showReportModal} onHide={() => setShowReportModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Report Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedReport && (
            <div>
              <p><strong>Course:</strong> {selectedReport.course_name}</p>
              <p><strong>Class:</strong> {selectedReport.class_name}</p>
              <p><strong>Lecturer:</strong> {selectedReport.lecturer_name}</p>
              <p><strong>Date:</strong> {selectedReport.date_of_lecture}</p>
              <p><strong>Week:</strong> {selectedReport.week_of_reporting}</p>
              <p><strong>Topic:</strong> {selectedReport.topic_taught}</p>
              <p><strong>Learning Outcomes:</strong> {selectedReport.learning_outcomes}</p>
              <p><strong>Recommendations:</strong> {selectedReport.recommendations}</p>
              <p><strong>Students Present:</strong> {selectedReport.students_present}</p>
              <p><strong>Total Registered:</strong> {selectedReport.total_registered}</p>
              <Form.Group className="mt-3">
                <Form.Label>Feedback</Form.Label>
                <Form.Control as="textarea" rows={4} value={feedbackText} onChange={(e) => setFeedbackText(e.target.value)} />
              </Form.Group>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReportModal(false)}>Close</Button>
          <Button variant="primary" onClick={async () => {
            if (!selectedReport) return;
            try {
              const token = localStorage.getItem('token');
              const res = await fetch(`http://localhost:5001/api/reports/${selectedReport.id}/feedback`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : undefined },
                body: JSON.stringify({ feedback: feedbackText })
              });
              if (res.ok) {
                // update local report
                setReports((prev) => prev.map((r) => r.id === selectedReport.id ? { ...r, feedback: feedbackText } : r));
                setShowReportModal(false);
              } else {
                console.error('Failed to submit feedback');
              }
            } catch (err) {
              console.error('Error submitting feedback', err);
            }
          }}>Submit Feedback</Button>
        </Modal.Footer>
      </Modal>

      {/* Reports Submission Chart */}
      <h4 className="mt-5 mb-3">Reports Submission Trend</h4>
      <div style={{ width: "100%", height: 300 }} className="animate_animated animate_fadeIn">
        <ResponsiveContainer>
          <BarChart data={stats}>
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

export default PLDashboard;