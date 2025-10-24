import React, { useState } from "react";
import { Form, Button, Alert, Container, Card, Row, Col } from "react-bootstrap";
import "animate.css";

function SubmitReportForm({ user }) {
  const [formData, setFormData] = useState({
    faculty_name: "",
    class_name: "",
    week_of_reporting: "",
    date_of_lecture: "",
    course_name: "",
    course_code: "",
    lecturer_name: user?.name || "",
    students_present: "",
    total_registered: "",
    venue: "",
    scheduled_time: "",
    topic_taught: "",
    learning_outcomes: "",
    recommendations: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...formData,
      lecturer_id: user?.id,
      students_present: Number(formData.students_present),
      total_registered: Number(formData.total_registered),
    };

    try {
      const res = await fetch("http://localhost:5001/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("✅ Report submitted successfully!");
        setFormData({
          faculty_name: "",
          class_name: "",
          week_of_reporting: "",
          date_of_lecture: "",
          course_name: "",
          course_code: "",
          lecturer_name: user?.name || "",
          students_present: "",
          total_registered: "",
          venue: "",
          scheduled_time: "",
          topic_taught: "",
          learning_outcomes: "",
          recommendations: "",
        });
      } else {
        setMessage(`❌ ${data.message || "Error submitting report"}`);
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Server error. Please check backend connection.");
    }
  };

  return (
    <Container className="mt-4 animate__animated animate__fadeIn">
      <Card className="p-4 shadow-sm">
        <Card.Title className="mb-3 text-success">Submit Lecture Report</Card.Title>

        {message && (
          <Alert variant={message.startsWith("✅") ? "success" : "danger"}>
            {message}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Faculty Name</Form.Label>
                <Form.Control
                  type="text"
                  name="faculty_name"
                  value={formData.faculty_name}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Class Name</Form.Label>
                <Form.Control
                  type="text"
                  name="class_name"
                  value={formData.class_name}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Week of Reporting</Form.Label>
                <Form.Control
                  type="text"
                  name="week_of_reporting"
                  value={formData.week_of_reporting}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={4}>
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
            </Col>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Course Code</Form.Label>
                <Form.Control
                  type="text"
                  name="course_code"
                  value={formData.course_code}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Course Name</Form.Label>
                <Form.Control
                  type="text"
                  name="course_name"
                  value={formData.course_name}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Lecturer’s Name</Form.Label>
                <Form.Control
                  type="text"
                  name="lecturer_name"
                  value={formData.lecturer_name}
                  disabled
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Students Present</Form.Label>
                <Form.Control
                  type="number"
                  name="students_present"
                  value={formData.students_present}
                  onChange={handleChange}
                  min={0}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Total Registered Students</Form.Label>
                <Form.Control
                  type="number"
                  name="total_registered"
                  value={formData.total_registered}
                  onChange={handleChange}
                  min={0}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Venue</Form.Label>
                <Form.Control
                  type="text"
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Scheduled Lecture Time</Form.Label>
                <Form.Control
                  type="text"
                  name="scheduled_time"
                  value={formData.scheduled_time}
                  onChange={handleChange}
                  placeholder="e.g., 08:00"
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Topic Taught</Form.Label>
            <Form.Control
              type="text"
              name="topic_taught"
              value={formData.topic_taught}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Learning Outcomes</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="learning_outcomes"
              value={formData.learning_outcomes}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Lecturer’s Recommendations</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="recommendations"
              value={formData.recommendations}
              onChange={handleChange}
            />
          </Form.Group>

          <Button variant="success" type="submit" className="px-5">
            Submit Report
          </Button>
        </Form>
      </Card>
    </Container>
  );
}

export default SubmitReportForm;