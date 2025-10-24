import React, { useEffect, useState } from "react";
import { Card, Row, Col, Table, Button } from "react-bootstrap";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { FaClipboardList, FaClock, FaCheckCircle } from "react-icons/fa";
import "animate.css";

function Dashboard({ user }) {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState([]);

  useEffect(() => {
    fetch(`http://localhost:5001/api/reports/${user.role}/${user.id}`)
      .then(res => res.json())
      .then(data => setReports(Array.isArray(data) ? data : []))
      .catch(err => console.error(err));

    fetch(`http://localhost:5001/api/reports/${user.role}/${user.id}/stats`)
      .then(res => res.json())
      .then(data => setStats(Array.isArray(data) ? data : []))
      .catch(err => console.error(err));
  }, [user]);

  // Development/demo fallback sample data when backend has no records
  useEffect(() => {
    const sampleReports = [
      { id: 1001, lecturer_name: "Dr. Alice", week_of_reporting: "2025-W01", date_of_lecture: "2025-01-07", topic_taught: "Intro to Engineering", status: "approved" },
      { id: 1002, lecturer_name: "Dr. Bob", week_of_reporting: "2025-W02", date_of_lecture: "2025-01-14", topic_taught: "Databases", status: "pending" }
    ];
    const sampleStats = [{ week: "2025-W01", count: 1 }, { week: "2025-W02", count: 1 }];

    if (!Array.isArray(reports) || reports.length === 0) setReports(sampleReports);
    if (!Array.isArray(stats) || stats.length === 0) setStats(sampleStats);
  }, []);

  const handleApproval = (reportId, status) => {
    fetch(`http://localhost:5001/api/reports/${reportId}/approve`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
      .then(res => res.json())
      .then(() => {
        setReports(prev =>
          prev.map(r => (r.id === reportId ? { ...r, status } : r))
        );
      })
      .catch(err => console.error(err));
  };

  // Card colors & icons
  const cardData = [
    { title: "Total Reports", value: reports.length, color: "#007bff", icon: <FaClipboardList size={24} /> },
    { title: "Pending Reports", value: reports.filter(r => r.status === "pending").length, color: "#ffc107", icon: <FaClock size={24} /> },
    { title: "Approved Reports", value: reports.filter(r => r.status === "approved").length, color: "#28a745", icon: <FaCheckCircle size={24} /> },
  ];

  return (
    <div className="container mt-4 animate__animated animate__fadeIn">
      <h2 className="mb-4 text-primary">{user.role.toUpperCase()} Dashboard - {user.name}</h2>

      {/* Summary Cards */}
      <Row className="mb-4">
        {cardData.map((card, idx) => (
          <Col md={4} key={idx}>
            <Card
              className="text-center shadow-sm p-3 mb-3 rounded animate__animated animate__fadeInUp"
              style={{ borderTop: `5px solid ${card.color}`, cursor: "pointer", transition: "transform 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
              onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
            >
              <Card.Body>
                <div className="mb-2" style={{ color: card.color }}>{card.icon}</div>
                <Card.Title>{card.title}</Card.Title>
                <Card.Text style={{ fontSize: "1.5rem", fontWeight: "bold" }}>{card.value}</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Reports Table */}
      {reports.length > 0 && (
        <>
          <h4 className="mt-4 mb-2">Reports</h4>
          <Table striped bordered hover responsive className="animate__animated animate__fadeInUp">
            <thead>
              <tr>
                <th>ID</th>
                <th>Lecturer</th>
                <th>Week</th>
                <th>Date</th>
                <th>Topic</th>
                <th>Status</th>
                {user.role !== "student" && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {reports.map(report => (
                <tr key={report.id}>
                  <td>{report.id}</td>
                  <td>{report.lecturer_name}</td>
                  <td>{report.week_of_reporting}</td>
                  <td>{report.date_of_lecture}</td>
                  <td>{report.topic_taught}</td>
                  <td>{report.status}</td>
                  {user.role !== "student" && report.status === "pending" && (
                    <td>
                      <Button variant="success" size="sm" className="me-2" onClick={() => handleApproval(report.id, "approved")}>Approve</Button>
                      <Button variant="danger" size="sm" onClick={() => handleApproval(report.id, "rejected")}>Reject</Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        </>
      )}

      {/* Chart */}
      {stats.length > 0 && (
        <>
          <h4 className="mt-5 mb-3">Report Submission Trend</h4>
          <div style={{ width: "100%", height: 300 }} className="animate__animated animate__fadeIn">
            <ResponsiveContainer>
              <BarChart data={stats}>
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#007bff" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;