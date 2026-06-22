import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import Users from "./pages/users";     
import CourseUnits from "./pages/courseUnits";  // Admin: units by course
import RegisterAdmin from "./pages/registerAdmin";
import Register from "./pages/register";
import ResultsPage from "./pages/transcripts";
import Layout from "./components/layout";
import Units from "./pages/units"; // Admin: manage all units
import Courses from "./pages/courses";// Admin: manage courses
import StudentUnits from "./pages/studentUnits";
import Admindashboard from "./pages/admindashboard";
import AppLayoutWrapper from "./components/appLayoutWrapper";

// ProtectedRoute wrapper
function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useSelector((state) => state.auth);

  if (!user) return <Navigate to="/" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/dashboard" replace />;

  return children;
}

function App() {
  const { user } = useSelector((state) => state.auth);
  //helpers
  function UnitsRouter() {
  const { user } = useSelector((state) => state.auth);

  if (user?.role === "student") return <StudentUnits />;
  if (user?.role === "admin") return <Units />;

  return <Navigate to="/dashboard" />;
}
function AdminOnly({ children }) {
  const { user } = useSelector((state) => state.auth);

  if (user?.role !== "admin") {
    return <Navigate to="/dashboard" />;
  }

  return children;
}
  return (
    <Router>
  <Routes>

    {/* PUBLIC */}
    <Route
      path="/"
      element={user ? <Navigate to="/dashboard" /> : <Login />}
    />
    <Route path="/register" element={<Register />} />
    <Route path="/register-admin" element={<RegisterAdmin />} />

    {/* PROTECTED LAYOUT */}
    <Route
      element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }
    >
      <Route element={<AppLayoutWrapper />}>
      {/* DASHBOARD (role-based) */}
      <Route
        path="dashboard"
        element={
          user?.role === "student"
            ? <Dashboard />
            : <Admindashboard />
        }
      />

      <Route path="results" element={<ResultsPage />} />

      {/* UNITS (role switch) */}
      <Route path="units" element={<UnitsRouter />} />

      {/* ADMIN ONLY */}
      <Route
        path="courses"
        element={
          <AdminOnly>
            <Courses />
          </AdminOnly>
        }
      />

      <Route
        path="academics/units/:courseId"
        element={
          <AdminOnly>
            <CourseUnits />
          </AdminOnly>
        }
      />

      <Route
        path="users"
        element={
          <AdminOnly>
            <Users />
          </AdminOnly>
        }
      />
      </Route>
    </Route>

    {/* fallback */}
    <Route path="*" element={<Navigate to="/" />} />

  </Routes>
</Router>
  );
}

export default App;
