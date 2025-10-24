// src/components/LecturerForm.js
import React, { useState } from "react";
import { Form, Button, Toast, ToastContainer } from "react-bootstrap";
import "animate.css";

function LecturerForm({ user }) {
  const [formData, setFormData] = useState({
    week_of_reporting: "",
    date_of_lecture: "",
    topic_taught: "",
    students_present: "",
  });

  const [showToast, setShowToast] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5001/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, lecturer_id: user.id }),
      });

      const data = await res.json();

      if (res.ok) {
        setFormData({
          week_of_reporting: "",
          date_of_lecture: "",
          topic_taught: "",
          students_present: "",
        });
        setShowToast(true);
      } else {
        alert(data.message || "Failed to submit report");
      }
    } catch (err) {
      console.error(err);
      alert("Error submitting report");
    }
  };

  return (
    <div className="container mt-4 animate__animated animate__fadeIn">
      <h2 className="mb-4 text-primary">Submit Lecture Report</h2>
      <Form onSubmit={handleSubmit} className="animate__animated animate__fadeInUp">
        <Form.Group className="mb-3">
          <Form.Label>Week of Reporting</Form.Label>
          <Form.Control
            type="text"
            name="week_of_reporting"
            value={formData.week_of_reporting}
            onChange={handleChange}
            placeholder="e.g. Week 1"
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Date of Lecture</Form.Label>
          <Form.Control
            type="date"
            name="date_of_lecture"
            value={formData.date_of_lecture}
            onChange={handleChange}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Topic Taught</Form.Label>
          <Form.Control
            type="text"
            name="topic_taught"
            value={formData.topic_taught}
            onChange={handleChange}
            placeholder="e.g. React Basics"
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Students Present</Form.Label>
          <Form.Control
            type="number"
            name="students_present"
            value={formData.students_present}
            onChange={handleChange}
            placeholder="e.g. 25"
            required
          />
        </Form.Group>

        <Button type="submit" className="btn btn-primary w-100">
          Submit Report
        </Button>
      </Form>

      {/* Toast confirmation */}
      <ToastContainer position="top-end" className="p-3">
        <Toast bg="success" show={showToast} onClose={() => setShowToast(false)} delay={3000} autohide>
          <Toast.Body className="text-white">Report submitted successfully!</Toast.Body>
        </Toast>
      </ToastContainer>
    </div>
  );
}

export default LecturerForm;