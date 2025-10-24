// src/components/AppNavbar.js
import React from "react";
import { Navbar, Nav, Container, Button } from "react-bootstrap";
import { NavLink, useNavigate } from "react-router-dom";
import 'animate.css';

function AppNavbar({ user, setUser }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/login");
  };

  const linkStyle = ({ isActive }) => ({
    fontWeight: isActive ? "bold" : "normal",
    color: isActive ? "#0d6efd" : "white",
    textDecoration: "none",
    marginRight: "1rem",
  });

  return (
    <Navbar bg="dark" variant="dark" expand="lg" sticky="top" className="animate_animated animate_fadeInDown">
      <Container>
        <Navbar.Brand as={NavLink} to="/dashboard" style={linkStyle}>
          LUCT
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/dashboard" style={linkStyle}>Dashboard</Nav.Link>

            {user && user.role === "lecturer" && (
              <Nav.Link as={NavLink} to="/feedback" style={linkStyle}>Feedback</Nav.Link>
            )}

            {user && user.role === "prl" && (
              <Nav.Link as={NavLink} to="/feedback" style={linkStyle}>Feedback</Nav.Link>
            )}

            {user && user.role === "pl" && (
              <>
                <Nav.Link as={NavLink} to="/classes" style={linkStyle}>Classes</Nav.Link>
                <Nav.Link as={NavLink} to="/courses" style={linkStyle}>Courses</Nav.Link>
                <Nav.Link as={NavLink} to="/feedback" style={linkStyle}>Feedback</Nav.Link>
              </>
            )}

            {user && user.role === "student" && (
              <Nav.Link as={NavLink} to="/feedback" style={linkStyle}>Feedback</Nav.Link>
            )}
          </Nav>

          {user && (
            <Button variant="outline-info" onClick={handleLogout}>
              Logout
            </Button>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default AppNavbar;