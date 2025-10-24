// 📁 src/components/PRLDashboard.js
import React, { useEffect, useState } from "react";
import { Card, Row, Col, Table, Button, Spinner, Alert, Modal, Form } from "react-bootstrap";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import "animate.css";

function PRLDashboard({ user }) {
  const [monitoring, setMonitoring] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user?.id) return;

    const fetchAllData = async () => {
      setLoading(true);
      try {
        const [monitoringRes, statsRes] = await Promise.all([
          fetch(`http://localhost:5001/api/monitoring/prl/${user.id}`),
          fetch(`http://localhost:5001/api/monitoring/prl/${user.id}/stats`)
        ]);

        const monitoringData = await monitoringRes.json();
        const statsData = await statsRes.json();

        setMonitoring(Array.isArray(monitoringData) ? monitoringData : []);
        setStats(Array.isArray(statsData) ? statsData : []);

        // Fallback sample data for PRL dashboard when backend has no data yet
        const sampleMonitoring = [
          { lecturer_id: 201, lecturer_name: "Dr. Smith", total_reports: 5, pending_reports: 1, approved_reports: 4, avg_rating: 4.5, last_submission: new Date().toISOString() }
        ];
        const sampleStats = [{ week: "2025-W01", count: 3 }, { week: "2025-W02", count: 2 }];

        if (!Array.isArray(monitoringData) || monitoringData.length === 0) setMonitoring(sampleMonitoring);
        if (!Array.isArray(statsData) || statsData.length === 0) setStats(sampleStats);
      } catch (err) {
        console.error("❌ Error loading PRL dashboard data:", err);
        setMessage("❌ Failed to load PRL dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [user.id]);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container mt-4 animate__animated animate__fadeIn">
      <h2 className="mb-4 text-primary">PRL Dashboard - {user.name}</h2>
      {message && <Alert variant="danger">{message}</Alert>}

      {/* 📊 Summary Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center shadow-sm p-3 mb-3 bg-white rounded">
            <Card.Body>
              <Card.Title>Total Lecturers</Card.Title>
              <Card.Text>{monitoring.length}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center shadow-sm p-3 mb-3 bg-white rounded">
            <Card.Body>
              <Card.Title>Total Reports</Card.Title>
              <Card.Text>{monitoring.reduce((sum, m) => sum + m.total_reports, 0)}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center shadow-sm p-3 mb-3 bg-white rounded">
            <Card.Body>
              <Card.Title>Approved Reports</Card.Title>
              <Card.Text>{monitoring.reduce((sum, m) => sum + m.approved_reports, 0)}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* 📋 Monitoring Table */}
      <h4 className="mt-4 mb-3">Lecturer Monitoring Overview</h4>
      {monitoring.length === 0 ? (
        <p className="text-muted">No monitoring data found.</p>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Lecturer ID</th>
              <th>Name</th>
              <th>Total Reports</th>
              <th>Pending</th>
              <th>Approved</th>
              <th>Average Rating</th>
              <th>Last Submission</th>
            </tr>
          </thead>
          <tbody>
            {monitoring.map((row) => (
              <tr key={row.lecturer_id}>
                <td>{row.lecturer_id}</td>
                <td>{row.lecturer_name}</td>
                <td>{row.total_reports}</td>
                <td>{row.pending_reports}</td>
                <td>{row.approved_reports}</td>
                <td>{row.avg_rating || "N/A"}</td>
                <td>{row.last_submission ? new Date(row.last_submission).toLocaleDateString() : "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {/* 📈 Report Submission Trend */}
      <h4 className="mt-5 mb-3">Report Submission Trend</h4>
      {stats.length === 0 ? (
        <p className="text-muted">No chart data available.</p>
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

export default PRLDashboard;