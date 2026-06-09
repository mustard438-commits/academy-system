import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import API from "../api";

export default function Attendance() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get("/classes").then((r) => setClasses(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    setLoading(true);
    setMessage("");

    Promise.all([
      API.get("/students", { params: { class_id: selectedClass } }),
      API.get("/attendance", { params: { class_id: selectedClass, date } }),
    ])
      .then(([studRes, attRes]) => {
        setStudents(studRes.data);
        const existingMap = {};
        attRes.data.forEach((a) => { existingMap[a.student_id] = a.status; });
        const defaultMap = {};
        studRes.data.forEach((s) => {
          defaultMap[s.id] = existingMap[s.id] || "present";
        });
        setAttendance(defaultMap);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedClass, date]);

  const markAll = (status) => {
    const updated = {};
    students.forEach((s) => { updated[s.id] = status; });
    setAttendance(updated);
  };

  const handleSave = async () => {
    if (!selectedClass) return;
    setSaving(true);
    setMessage("");
    try {
      const records = students.map((s) => ({
        student_id: s.id,
        status: attendance[s.id] || "present",
      }));
      await API.post("/attendance", { records, class_id: selectedClass, date });
      setMessage("Attendance saved successfully!");
    } catch (err) {
      setMessage("Error saving attendance.");
    } finally {
      setSaving(false);
    }
  };

  const presentCount = Object.values(attendance).filter((v) => v === "present").length;
  const absentCount  = Object.values(attendance).filter((v) => v === "absent").length;
  const lateCount    = Object.values(attendance).filter((v) => v === "late").length;

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content">
        <h1 style={{ fontSize: "1.5rem", marginBottom: 24 }}>Attendance</h1>

        <div className="card">
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 16 }}>
            <div className="form-group" style={{ minWidth: 200, marginBottom: 0 }}>
              <label>Select Class</label>
              <select className="form-control" value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}>
                <option value="">-- Choose class --</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} {c.section || ""}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Date</label>
              <input className="form-control" type="date" value={date}
                onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          {selectedClass && students.length > 0 && (
            <>
              <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: "0.85rem", color: "#555", fontWeight: 600 }}>Mark All:</span>
                <button className="btn btn-success" style={{ padding: "6px 14px", fontSize: "0.8rem" }} onClick={() => markAll("present")}>Present</button>
                <button className="btn btn-danger"  style={{ padding: "6px 14px", fontSize: "0.8rem" }} onClick={() => markAll("absent")}>Absent</button>
                <button className="btn btn-outline" style={{ padding: "6px 14px", fontSize: "0.8rem" }} onClick={() => markAll("late")}>Late</button>
                <div style={{ marginLeft: "auto", display: "flex", gap: 12 }}>
                  <span className="badge badge-green">✅ {presentCount} Present</span>
                  <span className="badge badge-red">❌ {absentCount} Absent</span>
                  <span className="badge badge-yellow">⏰ {lateCount} Late</span>
                </div>
              </div>

              {message && (
                <div className={`alert ${message.includes("Error") ? "alert-error" : "alert-success"}`}>
                  {message}
                </div>
              )}

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Student Name</th>
                      <th>Father's Name</th>
                      <th style={{ textAlign: "center" }}>Present</th>
                      <th style={{ textAlign: "center" }}>Absent</th>
                      <th style={{ textAlign: "center" }}>Late</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s, i) => (
                      <tr key={s.id} style={{
                        background: attendance[s.id] === "absent" ? "#fff5f5"
                          : attendance[s.id] === "late" ? "#fefce8" : "#f0fdf4"
                      }}>
                        <td>{i + 1}</td>
                        <td><strong>{s.name}</strong></td>
                        <td style={{ color: "#666" }}>{s.father_name || "—"}</td>
                        {["present", "absent", "late"].map((status) => (
                          <td key={status} style={{ textAlign: "center" }}>
                            <input
                              type="radio"
                              name={`att-${s.id}`}
                              checked={attendance[s.id] === status}
                              onChange={() => setAttendance({ ...attendance, [s.id]: status })}
                              style={{ width: 18, height: 18, cursor: "pointer" }}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: 20, textAlign: "right" }}>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ padding: "12px 28px" }}>
                  {saving ? "Saving..." : "💾 Save Attendance"}
                </button>
              </div>
            </>
          )}

          {selectedClass && !loading && students.length === 0 && (
            <p style={{ color: "#888", padding: 16 }}>No students in this class.</p>
          )}

          {!selectedClass && (
            <p style={{ color: "#aaa", padding: 16, textAlign: "center" }}>
              Please select a class to mark attendance.
            </p>
          )}

          {loading && <p style={{ padding: 16, color: "#888" }}>Loading students...</p>}
        </div>
      </div>
    </div>
  );
}
