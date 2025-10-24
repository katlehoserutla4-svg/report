import React, { useState } from "react";
import { Form, Button, Alert, Container, Row, Col, Card, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5001/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: email.trim(), password, role }),
      });

      // Safely parse JSON only if present
      let data = {};
      try {
        data = await res.json();
      } catch (err) {
        // ignore parse errors
      }

      if (res.ok) {
        setSuccess("Account created. Redirecting to login...");
        setTimeout(() => navigate("/login"), 1200);
      } else if (res.status === 409) {
        setError((data && data.message) || "Email already registered");
      } else {
        setError((data && data.message) || `Registration failed (${res.status})`);
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Check backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container fluid className="d-flex vh-100">
      <Row className="justify-content-center align-self-center w-100">
        <Col xs={11} sm={8} md={6} lg={4} className="mx-auto">
          <Card className="p-3 shadow">
            <Card.Body>
              <h4 className="mb-3 text-center">Create an account</h4>

              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleRegister}>
                <Form.Group className="mb-2">
                  <Form.Control placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Control type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Control type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Select value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="student">Student</option>
                    <option value="lecturer">Lecturer</option>
                    <option value="prl">PRL</option>
                    <option value="pl">PL</option>
                  </Form.Select>
                </Form.Group>

                <Button type="submit" className="w-100 btn btn-primary" disabled={loading}>
                  {loading ? <Spinner animation="border" size="sm" /> : "Create account"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Register;
