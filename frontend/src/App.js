import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import Students from "./pages/Students";
import Attendance from "./pages/Attendance";
import Teachers from "./pages/Teachers";
import Classes from "./pages/Classes";

function PrivateRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 40 }}>Loading...</div>;
  if (!user) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/teacher"} replace />;
  }
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route path="/admin" element={
          <PrivateRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </PrivateRoute>
        } />

        <Route path="/teacher" element={
          <PrivateRoute allowedRoles={["teacher"]}>
            <TeacherDashboard />
          </PrivateRoute>
        } />

        <Route path="/students" element={
          <PrivateRoute allowedRoles={["admin", "teacher"]}>
            <Students />
          </PrivateRoute>
        } />

        <Route path="/attendance" element={
          <PrivateRoute allowedRoles={["admin", "teacher"]}>
            <Attendance />
          </PrivateRoute>
        } />

        <Route path="/teachers" element={
          <PrivateRoute allowedRoles={["admin"]}>
            <Teachers />
          </PrivateRoute>
        } />

        <Route path="/classes" element={
          <PrivateRoute allowedRoles={["admin"]}>
            <Classes />
          </PrivateRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
