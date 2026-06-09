import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import API from "../api";

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [name, setName] = useState("");
  const [section, setSection] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const res = await API.get("/classes");
      setClasses(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClasses(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    setAdding(true);
    try {
      await API.post("/classes", { name, section });
      setName("");
      setSection("");
      fetchClasses();
    } catch (err) {
      setError(err.response?.data?.message || "Error adding class");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this class?")) return;
    try {
      await API.delete(`/classes/${id}`);
      fetchClasses();
    } catch (err) {
      alert("Error deleting class");
    }
  };

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content">
        <h1 style={{ fontSize: "1.5rem", marginBottom: 24 }}>Classes</h1>

        <div className="card" style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: "1rem", marginBottom: 16 }}>Add New Class</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleAdd} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
            <div className="form-group" style={{ marginBottom: 0, minWidth: 200 }}>
              <label>Class Name *</label>
              <input className="form-control" placeholder="e.g. Grade 5" value={name}
                onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0, minWidth: 160 }}>
              <label>Section</label>
              <input className="form-control" placeholder="e.g. A" value={section}
                onChange={(e) => setSection(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={adding}>
              {adding ? "Adding..." : "+ Add Class"}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="table-wrapper">
            {loading ? (
              <p style={{ padding: 16, color: "#888" }}>Loading...</p>
            ) : classes.length === 0 ? (
              <p style={{ padding: 16, color: "#888" }}>No classes yet.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Class Name</th>
                    <th>Section</th>
                    <th>Students</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map((c, i) => (
                    <tr key={c.id}>
                      <td>{i + 1}</td>
                      <td><strong>{c.name}</strong></td>
                      <td>{c.section || "—"}</td>
                      <td>
                        <span className="badge badge-green">{c.student_count || 0} students</span>
                      </td>
                      <td>
                        <button className="btn btn-danger"
                          style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                          onClick={() => handleDelete(c.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
