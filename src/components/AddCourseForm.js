import React, { useState } from "react";
import { Form, Button, Card } from "react-bootstrap";
import "animate.css";

function AddCourseForm() {
  const [course, setCourse] = useState({ name: "", code: "" });

  const handleChange = (e) => setCourse({ ...course, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5001/api/courses/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(course),
      });
      const data = await res.json();
      if (res.ok) alert("Course added!");
      else alert(data.message);
    } catch (err) {
      console.error(err);
      alert("Error adding course");
    }
  };

  return (
    <Card className="p-4 mb-3 animate__animated animate__fadeInUp">
      <h3 className="mb-3">Add Course</h3>
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Course Name</Form.Label>
          <Form.Control type="text" name="name" value={course.name} onChange={handleChange} required />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Course Code</Form.Label>
          <Form.Control type="text" name="code" value={course.code} onChange={handleChange} required />
        </Form.Group>

        <Button type="submit" className="btn btn-primary w-100 animate__animated animate__pulse">
          Add Course
        </Button>
      </Form>
    </Card>
  );
}

export default AddCourseForm;
