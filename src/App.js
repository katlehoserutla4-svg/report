// src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'animate.css';

// Auth/Login
import Login from "./components/Login";
import Register from "./components/Register";

// Dashboards
import LecturerDashboard from "./components/LecturerDashboard";
import PRLDashboard from "./components/PRLDashboard";
import PLDashboard from "./components/PLDashboard";
import StudentDashboard from "./components/StudentDashboard";

// PL Management
import ClassesDashboard from "./components/ClassesDashboard";
import CoursesDashboard from "./components/CoursesDashboard";

// Other components
import AppNavbar from "./components/AppNavbar";
import AddCourseForm from "./components/AddCourseForm";
import FeedbackForm from "./components/FeedbackForm";
import SubmitReportForm from "./components/SubmitReportForm";

function App() {
  const [user, setUser] = React.useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  return (
    <>
      {/* Navbar for logged-in users */}
      <AppNavbar user={user} setUser={setUser} />

      <Routes>
        {/* Login route */}
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboard routes */}
        {user.role === "lecturer" && (
          <Route path="/dashboard" element={<LecturerDashboard user={user} />} />
        )}
        {user.role === "prl" && (
          <Route path="/dashboard" element={<PRLDashboard user={user} />} />
        )}
        {user.role === "pl" && (
          <>
            {/* Main dashboard */}
            <Route path="/dashboard" element={<PLDashboard user={user} />} />

            {/* PL management pages */}
            <Route path="/courses" element={<CoursesDashboard user={user} />} />
            <Route path="/classes" element={<ClassesDashboard user={user} />} />
            <Route path="/feedback" element={<FeedbackForm user={user} />} />
          </>
        )}
        {user.role === "student" && (
          <Route path="/dashboard" element={<StudentDashboard user={user} />} />
        )}

        {/* Additional routes */}
        <Route path="/add-course" element={<AddCourseForm user={user} />} />
        <Route path="/submit-report" element={<SubmitReportForm user={user} />} />

        {/* Redirect unknown routes */}
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </>
  );
}

export default App;