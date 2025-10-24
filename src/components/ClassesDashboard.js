import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Alert } from "react-bootstrap";
import "animate.css";

function ClassesDashboard() {
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: "", variant: "" });
  const [newClass, setNewClass] = useState({
    id: null,
    class_name: "",
    venue: "",
    scheduled_time: "",
    course_id: "",
    lecturer_id: ""
  });

  const fetchClasses = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/classes");
      const data = await res.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("❌ Error fetching classes:", err);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/courses");
      const data = await res.json();
      // Ensure we always store an array (API may return { courses: [...] } or a single object)
      if (Array.isArray(data)) setCourses(data);
      else if (data && Array.isArray(data.courses)) setCourses(data.courses);
      else setCourses([]);
    } catch (err) {
      console.error("❌ Error fetching courses:", err);
    }
  };

  const fetchLecturers = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/users?role=lecturer");
      const data = await res.json();
      // Normalize to array
      if (Array.isArray(data)) setLecturers(data);
      else if (data && Array.isArray(data.users)) setLecturers(data.users);
      else setLecturers([]);
    } catch (err) {
      console.error("❌ Error fetching lecturers:", err);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchCourses();
    fetchLecturers();
  }, []);

  // Fallback sample data for development if backend returns nothing
  useEffect(() => {
    const sampleCourses = [
      { id: 1, course_name: "Software Engineering" },
      { id: 2, course_name: "Databases" }
    ];
    const sampleLecturers = [
      { id: 201, name: "Dr. Alice" },
      { id: 202, name: "Dr. Bob" }
    ];
    const sampleClasses = [
      { id: 11, class_name: "SE-A", venue: "Room 101", scheduled_time: "09:00", course_id: 1, lecturer_id: 201, lecturer_name: "Dr. Alice" },
      { id: 12, class_name: "DB-1", venue: "Room 102", scheduled_time: "11:00", course_id: 2, lecturer_id: 202, lecturer_name: "Dr. Bob" }
    ];

    if (!Array.isArray(courses) || courses.length === 0) setCourses(sampleCourses);
    if (!Array.isArray(lecturers) || lecturers.length === 0) setLecturers(sampleLecturers);
    if (!Array.isArray(classes) || classes.length === 0) setClasses(sampleClasses);
  }, []);

  const handleChange = (e) => {
    setNewClass({ ...newClass, [e.target.name]: e.target.value });
  };

  const showTemporaryAlert = (message, variant = "success") => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: "", variant: "" }), 3000);
  };

  const handleAddOrUpdateClass = async () => {
    try {
      const method = newClass.id ? "PUT" : "POST";
      const url = newClass.id
        ? `http://localhost:5001/api/classes/${newClass.id}`
        : "http://localhost:5001/api/classes";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClass),
      });

      if (res.ok) {
        setShowModal(false);
        setNewClass({
          id: null,
          class_name: "",
          venue: "",
          scheduled_time: "",
          course_id: "",
          lecturer_id: ""
        });
        fetchClasses();
        showTemporaryAlert(newClass.id ? "Class updated successfully!" : "Class added successfully!");
      } else {
        const error = await res.json();
        showTemporaryAlert(error.message, "danger");
      }
    } catch (err) {
      console.error("❌ Error saving class:", err);
      showTemporaryAlert("Failed to save class", "danger");
    }
  };

  const handleAssignLecturer = async (classId, lecturerId) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`http://localhost:5001/api/classes/${classId}/assign`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : undefined },
        body: JSON.stringify({ lecturer_id: lecturerId }),
      });
      fetchClasses();
      showTemporaryAlert("Lecturer assigned successfully!");
    } catch (err) {
      console.error("❌ Error assigning lecturer:", err);
      showTemporaryAlert("Failed to assign lecturer", "danger");
    }
  };

  const handleChangeCourse = async (classId, courseId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5001/api/classes/${classId}/assign-course`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : undefined },
        body: JSON.stringify({ course_id: courseId })
      });
      if (res.ok) {
        fetchClasses();
        showTemporaryAlert('Course reassigned successfully');
      } else {
        const err = await res.json();
        showTemporaryAlert(err.message || 'Failed to reassign course', 'danger');
      }
    } catch (err) {
      console.error('❌ Error changing course:', err);
      showTemporaryAlert('Failed to change course', 'danger');
    }
  };

  const handleEditClass = (cls) => {
    setNewClass({
      id: cls.id,
      class_name: cls.class_name,
      venue: cls.venue,
      scheduled_time: cls.scheduled_time,
      course_id: cls.course_id,
      lecturer_id: cls.lecturer_id || ""
    });
    setShowModal(true);
  };

  const handleDeleteClass = async (classId) => {
  if (!window.confirm("Are you sure you want to delete this class?")) return;

  try {
    const res = await fetch(`http://localhost:5001/api/classes/${classId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      fetchClasses();
      showTemporaryAlert("Class deleted successfully!", "success");
    } else {
      const error = await res.json();
      showTemporaryAlert(error.message, "danger");
    }
  } catch (err) {
    console.error("❌ Error deleting class:", err);
    showTemporaryAlert("Failed to delete class", "danger");
  }
};

  return (
    <div className="container mt-4">
      <h2 className="mb-4 text-primary">Classes Management</h2>

      {alert.show && (
        <Alert className="animate_animated animate_fadeIn" variant={alert.variant}>
          {alert.message}
        </Alert>
      )}

      <Button variant="success" onClick={() => setShowModal(true)}>
        + Add New Class
      </Button>

      <Table striped bordered hover responsive className="mt-3">
        <thead>
          <tr>
            <th>Class Name</th>
            <th>Course</th>
            <th>Venue</th>
            <th>Scheduled Time</th>
            <th>Assigned Lecturer</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(classes) && classes.map((cls) => (
            <tr key={cls.id}>
              <td>{cls.class_name}</td>
              <td>
                {/* Inline course selector for quick reassignment */}
                <Form.Select
                  value={cls.course_id || ""}
                  onChange={(e) => handleChangeCourse(cls.id, e.target.value)}
                  size="sm"
                  style={{ width: "200px" }}
                >
                  <option value="">-- Select Course --</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.course_name}</option>
                  ))}
                </Form.Select>
              </td>
              <td>{cls.venue}</td>
              <td>{cls.scheduled_time}</td>
              <td>{cls.lecturer_name || "Not assigned"}</td>
              <td>
                <Button
                  variant="warning"
                  size="sm"
                  onClick={() => handleEditClass(cls)}
                  className="me-2"
                >
                  Edit
                </Button>

                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDeleteClass(cls.id)}
                  className="ms-2"
                >
                  Delete
                </Button>
                <Form.Select
                  value={cls.lecturer_id || ""}
                  onChange={(e) => handleAssignLecturer(cls.id, e.target.value)}
                  size="sm"
                  style={{ display: "inline-block", width: "200px", marginLeft: "8px" }}
                >
                  <option value="">Assign Lecturer</option>
                  {lecturers.map((lec) => (
                    <option key={lec.id} value={lec.id}>
                      {lec.name}
                    </option>
                  ))}
                </Form.Select>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Add / Edit Class Modal */}
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        animation={true}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>{newClass.id ? "Edit Class" : "Add New Class"}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="animate_animated animate_fadeIn">
          <Form>
            <Form.Group className="mb-2">
              <Form.Label>Class Name</Form.Label>
              <Form.Control
                name="class_name"
                value={newClass.class_name}
                onChange={handleChange}
                placeholder="Enter class name"
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Course</Form.Label>
              <Form.Select
                name="course_id"
                value={newClass.course_id}
                onChange={handleChange}
              >
                <option value="">Select Course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.course_name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Venue</Form.Label>
              <Form.Control
                name="venue"
                value={newClass.venue}
                onChange={handleChange}
                placeholder="Enter venue"
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Scheduled Time</Form.Label>
              <Form.Control
                name="scheduled_time"
                value={newClass.scheduled_time}
                onChange={handleChange}
                placeholder="Enter time (e.g., 10:00 AM)"
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Assign Lecturer (Optional)</Form.Label>
              <Form.Select
                name="lecturer_id"
                value={newClass.lecturer_id}
                onChange={handleChange}
              >
                <option value="">Select Lecturer</option>
                {lecturers.map((lec) => (
                  <option key={lec.id} value={lec.id}>
                    {lec.name}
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
          <Button variant="primary" onClick={handleAddOrUpdateClass}>
            {newClass.id ? "Update Class" : "Add Class"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default ClassesDashboard;