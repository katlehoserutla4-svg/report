// src/components/ReportsTable.js
import React, { useEffect, useState } from "react";
import { Table, Button } from "react-bootstrap";
import "animate.css";

function ReportsTable({ user }) {
  const [reports, setReports] = useState([]);

  const fetchReports = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/reports");
      const data = await res.json();
      setReports(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;
    try {
      await fetch(`http://localhost:5001/api/reports/${id}`, { method: "DELETE" });
      setReports(reports.filter((r) => r.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="animate__animated animate__fadeIn">
      <h3 className="text-info mb-3">Reports</h3>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Week</th>
            <th>Date</th>
            <th>Topic</th>
            <th>Students Present</th>
            <th>Total</th>
            <th>Feedback</th>
            {user?.role === "lecturer" && <th>Actions</th>}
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
              <td>{report.total_registered}</td>
              <td>{report.feedback}</td>
              {user?.role === "lecturer" && (
                <td>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(report.id)}>
                    Delete
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

export default ReportsTable;