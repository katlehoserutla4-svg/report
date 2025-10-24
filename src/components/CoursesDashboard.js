import React, { useEffect, useState } from "react";
import { Card, Row, Col, Table, Button, Form, Modal } from "react-bootstrap";
import "animate.css";

function CoursesDashboard() {
  const [courses, setCourses] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState({
    course_name: "",
    course_code: "",
    faculty_name: "",
    assigned_to: ""
  });
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignCourse, setAssignCourse] = useState(null);
  const [assignTo, setAssignTo] = useState("");

  const fetchCourses = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/courses");
      const data = await res.json();
      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("❌ Error fetching courses:", err);
    }
  };

  const fetchLecturers = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/courses/lecturers");
      const data = await res.json();
      setLecturers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("❌ Error fetching lecturers:", err);
    }
  };

  useEffect(() => {
    fetchCourses();
    fetchLecturers();
  }, []);

  // --- Sample fallback data for development/demo when backend returns empty
  useEffect(() => {
    const sampleCourses = [
      { id: 1, course_name: "Software Engineering", course_code: "SE101", faculty_name: "Computer Science", assigned_to: "" },
      { id: 2, course_name: "Databases", course_code: "DB201", faculty_name: "Computer Science", assigned_to: "" }
    ];
    const sampleLecturers = [
      { id: 201, name: "Dr. Alice" },
      { id: 202, name: "Dr. Bob" }
    ];

    if (!Array.isArray(courses) || courses.length === 0) setCourses(sampleCourses);
    if (!Array.isArray(lecturers) || lecturers.length === 0) setLecturers(sampleLecturers);
  }, []);

  const handleInputChange = (e) => {
    setCourseForm({ ...courseForm, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setEditingCourse(null);
    setCourseForm({ course_name: "", course_code: "", faculty_name: "", assigned_to: "" });
    setShowModal(true);
  };

  const openEditModal = (course) => {
    setEditingCourse(course);
    setCourseForm({
      course_name: course.course_name,
      course_code: course.course_code,
      faculty_name: course.faculty_name,
      assigned_to: course.assigned_to || ""
    });
    setShowModal(true);
  };

  const handleSaveCourse = async () => {
    try {
      const method = editingCourse ? "PUT" : "POST";
      const url = editingCourse
        ? `http://localhost:5001/api/courses/${editingCourse.id}`
        : "http://localhost:5001/api/courses";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : undefined },
        body: JSON.stringify(courseForm)
      });

      if (res.ok) {
        setShowModal(false);
        fetchCourses();
      }
    } catch (err) {
      console.error("❌ Error saving course:", err);
    }
  };

  return (
    <div className="container mt-4 animate_animated animate_fadeIn">
      <h2 className="mb-4 text-primary">Courses Dashboard</h2>

      <Row className="mb-3">
        <Col>
          <Button
            className="animate_animated animate_fadeInUp"
            onClick={openAddModal}
          >
            + Add New Course
          </Button>
        </Col>
      </Row>

      <Table striped bordered hover responsive className="animate_animated animate_fadeInUp">
        <thead>
          <tr>
            <th>ID</th>
            <th>Course Name</th>
            <th>Course Code</th>
            <th>Faculty Name</th>
            <th>Assigned Lecturer</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.length > 0 ? (
            courses.map((course) => (
              <tr key={course.id}>
                <td>{course.id}</td>
                <td>{course.course_name}</td>
                <td>{course.course_code}</td>
                <td>{course.faculty_name}</td>
                <td>
                  {course.lecturer_name || lecturers.find((l) => l.id === course.assigned_to)?.name || "Not assigned"}
                </td>
                <td>
                  <Button size="sm" variant="info" onClick={() => openEditModal(course)} className="me-2">
                    Edit
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => { setAssignCourse(course); setAssignTo(course.assigned_to || ""); setShowAssignModal(true); }}>
                    Assign
                  </Button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="text-center">No courses found</td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* Add/Edit Course Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{editingCourse ? "Edit Course" : "Add New Course"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-2">
              <Form.Label>Course Name</Form.Label>
              <Form.Control
                type="text"
                name="course_name"
                value={courseForm.course_name}
                onChange={handleInputChange}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Course Code</Form.Label>
              <Form.Control
                type="text"
                name="course_code"
                value={courseForm.course_code}
                onChange={handleInputChange}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Faculty Name</Form.Label>
              <Form.Control
                type="text"
                name="faculty_name"
                value={courseForm.faculty_name}
                onChange={handleInputChange}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Assign Lecturer</Form.Label>
              <Form.Select
                name="assigned_to"
                value={courseForm.assigned_to}
                onChange={handleInputChange}
              >
                <option value="">-- Select Lecturer --</option>
                {lecturers.map((lecturer) => (
                  <option key={lecturer.id} value={lecturer.id}>
                    {lecturer.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveCourse}>
            {editingCourse ? "Save Changes" : "Add Course"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Assign Lecturer Modal */}
      <Modal show={showAssignModal} onHide={() => setShowAssignModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Assign Lecturer</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-2">
              <Form.Label>Select Lecturer</Form.Label>
              <Form.Select value={assignTo} onChange={(e) => setAssignTo(e.target.value)}>
                <option value="">-- Select Lecturer --</option>
                {lecturers.map((lecturer) => (
                  <option key={lecturer.id} value={lecturer.id}>{lecturer.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAssignModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={async () => {
            try {
              if (!assignCourse) return;
              const token = localStorage.getItem('token');
              const res = await fetch(`http://localhost:5001/api/courses/${assignCourse.id}/assign`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : undefined },
                body: JSON.stringify({ lecturer_id: assignTo })
              });
              if (res.ok) {
                setShowAssignModal(false);
                fetchCourses();
              } else {
                console.error('Failed to assign lecturer');
              }
            } catch (err) {
              console.error('Error assigning lecturer', err);
            }
          }}>Assign</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default CoursesDashboard;