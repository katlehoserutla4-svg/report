import React, { useState } from "react";
import { Form, Button, Image, Alert, Spinner, Card, Container, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "animate.css";
import universityLogo from "../assets/Limkokwing-University-01.png";

function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5001/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();

      if (res.ok) {
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);

        navigate("/dashboard");
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      setError("Login error. Check backend connection.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container fluid className="d-flex vh-100">
      <Row className="justify-content-center align-self-center w-100">
        <Col xs={11} sm={8} md={6} lg={4} className="mx-auto">
          <Card className="p-3 shadow animate__animated animate__fadeInDown">
            <Card.Body className="text-center">
              <Image
                src={universityLogo}
                alt="Limkokwing University"
                fluid
                style={{ maxWidth: "140px", marginBottom: "12px" }}
                className="animate__animated animate__bounceIn"
              />

              <h3 className="mb-3 text-info">Login</h3>

              {error && (
                <Alert variant="danger" className="animate__animated animate__fadeIn">
                  {error}
                </Alert>
              )}

              <Form onSubmit={handleLogin} className="animate__animated animate__fadeInUp text-start">
                <Form.Group className="mb-3">
                  <Form.Label visuallyHidden>Email</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-label="email"
                    autoComplete="email"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label visuallyHidden>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-label="password"
                    autoComplete="current-password"
                    required
                  />
                </Form.Group>

                <Button
                  type="submit"
                  className="btn btn-info w-100 animate__animated animate__pulse"
                  disabled={loading}
                >
                  {loading && (
                    <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
                  )}
                  Login
                </Button>
                <div className="text-center mt-3">
                  <a href="/register">Create an account</a>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Login;