import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import API from "../api";
import { useAuth } from "../context/AuthContext";

export default function TeacherDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ students: 0, presentToday: 0, absentToday: 0 });

  useEffect(() => {
    const load = async () => {
      try {
        const [studentsRes, attRes] = await Promise.all([
          API.get("/students"),
          API.get("/attendance/summary"),
        ]);
        setStats({
          students: studentsRes.data.length,
          presentToday: parseInt(attRes.data.present_count) || 0,
          absentToday: parseInt(attRes.data.absent_count) || 0,
        });
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content">
        <h1 style={{ marginBottom: 8, fontSize: "1.5rem" }}>
          Welcome, {user?.username} 👋
        </h1>
        <p style={{ color: "#888", marginBottom: 24 }}>
          {new Date().toLocaleDateString("en-PK", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>

        <div className="stats-row">
          <div className="stat-card">
            <div style={{ fontSize: "1.8rem" }}>🎓</div>
            <h2>{stats.students}</h2>
            <p>Total Students</p>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: "1.8rem" }}>✅</div>
            <h2 style={{ color: "#16a34a" }}>{stats.presentToday}</h2>
            <p>Present Today</p>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: "1.8rem" }}>❌</div>
            <h2 style={{ color: "#dc2626" }}>{stats.absentToday}</h2>
            <p>Absent Today</p>
          </div>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: 16, fontSize: "1.1rem" }}>Quick Actions</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button className="btn btn-success" onClick={() => navigate("/attendance")}>
              ✅ Mark Attendance
            </button>
            <button className="btn btn-primary" onClick={() => navigate("/students")}>
              + Add Student
            </button>
            <button className="btn btn-outline" onClick={() => navigate("/students")}>
              👁 View Students
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
