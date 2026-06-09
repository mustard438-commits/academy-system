import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import API from "../api";

function TeacherModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name: "", username: "", password: "", subject: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await API.post("/teachers", form);
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || "Error adding teacher");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Add Teacher</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          {[
            { label: "Full Name *", key: "name", type: "text", required: true },
            { label: "Username *", key: "username", type: "text", required: true },
            { label: "Password *", key: "password", type: "password", required: true },
            { label: "Subject",    key: "subject",  type: "text" },
            { label: "Phone",      key: "phone",    type: "text" },
          ].map(({ label, key, type, required }) => (
            <div className="form-group" key={key}>
              <label>{label}</label>
              <input className="form-control" type={type} value={form[key]} required={required}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Adding..." : "Add Teacher"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await API.get("/teachers");
      setTeachers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTeachers(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this teacher and their account?")) return;
    try {
      await API.delete(`/teachers/${id}`);
      fetchTeachers();
    } catch (err) {
      alert("Error deleting teacher");
    }
  };

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h1 style={{ fontSize: "1.5rem" }}>Teachers</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Teacher</button>
        </div>

        <div className="card">
          <div className="table-wrapper">
            {loading ? (
              <p style={{ padding: 16, color: "#888" }}>Loading...</p>
            ) : teachers.length === 0 ? (
              <p style={{ padding: 16, color: "#888" }}>No teachers yet.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Username</th>
                    <th>Subject</th>
                    <th>Phone</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((t, i) => (
                    <tr key={t.id}>
                      <td>{i + 1}</td>
                      <td><strong>{t.name}</strong></td>
                      <td><code>{t.username}</code></td>
                      <td>{t.subject || "—"}</td>
                      <td>{t.phone || "—"}</td>
                      <td>
                        <button className="btn btn-danger"
                          style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                          onClick={() => handleDelete(t.id)}>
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

      {showModal && (
        <TeacherModal
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchTeachers(); }}
        />
      )}
    </div>
  );
}
