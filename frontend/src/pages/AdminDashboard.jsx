import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import API from "../api";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    classes: 0,
    presentToday: 0,
    absentToday: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [studentsRes, teachersRes, classesRes, attendanceRes] = await Promise.all([
          API.get("/students"),
          API.get("/teachers"),
          API.get("/classes"),
          API.get("/attendance/summary"),
        ]);

        setStats({
          students: studentsRes.data.length,
          teachers: teachersRes.data.length,
          classes: classesRes.data.length,
          presentToday: parseInt(attendanceRes.data.present_count) || 0,
          absentToday: parseInt(attendanceRes.data.absent_count) || 0,
        });
      } catch (err) {
        console.error("Failed to load stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statItems = [
    { label: "Total Students", value: stats.students, color: "#4f46e5", icon: "🎓" },
    { label: "Total Teachers", value: stats.teachers, color: "#0891b2", icon: "👨‍🏫" },
    { label: "Classes",        value: stats.classes,  color: "#7c3aed", icon: "🏫" },
    { label: "Present Today",  value: stats.presentToday, color: "#16a34a", icon: "✅" },
    { label: "Absent Today",   value: stats.absentToday,  color: "#dc2626", icon: "❌" },
  ];

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content">
        <h1 style={{ marginBottom: 8, fontSize: "1.5rem" }}>Admin Dashboard</h1>
        <p style={{ color: "#888", marginBottom: 24 }}>
          {new Date().toLocaleDateString("en-PK", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>

        {loading ? (
          <p>Loading stats...</p>
        ) : (
          <div className="stats-row">
            {statItems.map((s) => (
              <div key={s.label} className="stat-card">
                <div style={{ fontSize: "1.8rem" }}>{s.icon}</div>
                <h2 style={{ color: s.color, marginTop: 8 }}>{s.value}</h2>
                <p>{s.label}</p>
              </div>
            ))}
          </div>
        )}

        <div className="card">
          <h2 style={{ marginBottom: 16, fontSize: "1.1rem" }}>Quick Actions</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link to="/students"  className="btn btn-primary">+ Add Student</Link>
            <Link to="/teachers"  className="btn btn-outline">+ Add Teacher</Link>
            <Link to="/classes"   className="btn btn-outline">+ Add Class</Link>
            <Link to="/attendance" className="btn btn-success">Mark Attendance</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
