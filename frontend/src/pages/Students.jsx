import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import API from "../api";
import { useAuth } from "../context/AuthContext";

function StudentModal({ student, classes, onClose, onSave }) {
  const [form, setForm] = useState(
    student || { name: "", father_name: "", class_id: "", phone: "", address: "", status: "active" }
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (student) {
        await API.put(`/students/${student.id}`, form);
      } else {
        await API.post("/students", form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || "Error saving student");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{student ? "Edit Student" : "Add Student"}</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Student Name *</label>
            <input className="form-control" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Father's Name</label>
            <input className="form-control" value={form.father_name}
              onChange={(e) => setForm({ ...form, father_name: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Class *</label>
            <select className="form-control" value={form.class_id}
              onChange={(e) => setForm({ ...form, class_id: e.target.value })} required>
              <option value="">Select class</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name} {c.section || ""}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input className="form-control" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Address</label>
            <input className="form-control" value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          {student && (
            <div className="form-group">
              <label>Status</label>
              <select className="form-control" value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          )}
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Students() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filterClass) params.class_id = filterClass;
      const res = await API.get("/students", { params });
      setStudents(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    API.get("/classes").then((r) => setClasses(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 300);
    return () => clearTimeout(timer);
  }, [search, filterClass]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    try {
      await API.delete(`/students/${id}`);
      fetchStudents();
    } catch (err) {
      alert("Error deleting student");
    }
  };

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h1 style={{ fontSize: "1.5rem" }}>Students</h1>
          <button className="btn btn-primary" onClick={() => { setEditStudent(null); setShowModal(true); }}>
            + Add Student
          </button>
        </div>

        <div className="card">
          <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
            <input
              className="form-control"
              style={{ maxWidth: 280 }}
              placeholder="Search by name or father's name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="form-control"
              style={{ maxWidth: 200 }}
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name} {c.section || ""}</option>
              ))}
            </select>
          </div>

          <div className="table-wrapper">
            {loading ? (
              <p style={{ padding: 16, color: "#888" }}>Loading...</p>
            ) : students.length === 0 ? (
              <p style={{ padding: 16, color: "#888" }}>No students found.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Father's Name</th>
                    <th>Class</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={s.id}>
                      <td>{i + 1}</td>
                      <td><strong>{s.name}</strong></td>
                      <td>{s.father_name || "—"}</td>
                      <td>{s.class_name || "—"}</td>
                      <td>{s.phone || "—"}</td>
                      <td>
                        <span className={`badge ${s.status === "active" ? "badge-green" : "badge-red"}`}>
                          {s.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-outline"
                          style={{ marginRight: 8, padding: "6px 12px", fontSize: "0.8rem" }}
                          onClick={() => { setEditStudent(s); setShowModal(true); }}
                        >
                          Edit
                        </button>
                        {user?.role === "admin" && (
                          <button
                            className="btn btn-danger"
                            style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                            onClick={() => handleDelete(s.id)}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <StudentModal
          student={editStudent}
          classes={classes}
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchStudents(); }}
        />
      )}
    </div>
  );
}
