import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const styles = {
  sidebar: {
    width: 240,
    background: "#1e1b4b",
    minHeight: "100vh",
    position: "fixed",
    top: 0,
    left: 0,
    display: "flex",
    flexDirection: "column",
    padding: "24px 0",
  },
  brand: {
    color: "white",
    fontSize: "1.2rem",
    fontWeight: 700,
    padding: "0 24px 24px",
    borderBottom: "1px solid rgba(255,255,255,0.1)",
  },
  nav: { flex: 1, marginTop: 16 },
  link: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "12px 24px",
    color: "rgba(255,255,255,0.7)",
    textDecoration: "none",
    fontSize: "0.9rem",
    transition: "background 0.2s, color 0.2s",
  },
  activeLink: {
    background: "rgba(255,255,255,0.1)",
    color: "white",
    borderLeft: "3px solid #818cf8",
  },
  logoutBtn: {
    margin: "16px",
    padding: "10px",
    background: "rgba(239,68,68,0.2)",
    color: "#fca5a5",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: "0.9rem",
    fontWeight: 600,
  },
  userInfo: {
    padding: "12px 24px",
    borderTop: "1px solid rgba(255,255,255,0.1)",
    color: "rgba(255,255,255,0.6)",
    fontSize: "0.8rem",
  },
};

const adminLinks = [
  { to: "/admin",      label: "📊 Dashboard" },
  { to: "/students",   label: "🎓 Students" },
  { to: "/teachers",   label: "👨‍🏫 Teachers" },
  { to: "/classes",    label: "🏫 Classes" },
  { to: "/attendance", label: "✅ Attendance" },
];

const teacherLinks = [
  { to: "/teacher",    label: "📊 Dashboard" },
  { to: "/students",   label: "🎓 Students" },
  { to: "/attendance", label: "✅ Attendance" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = user?.role === "admin" ? adminLinks : teacherLinks;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div style={styles.sidebar}>
      <div style={styles.brand}>🏫 Academy System</div>

      <nav style={styles.nav}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            style={({ isActive }) => ({
              ...styles.link,
              ...(isActive ? styles.activeLink : {}),
            })}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div style={styles.userInfo}>
        Logged in as<br />
        <strong style={{ color: "white" }}>{user?.username}</strong>{" "}
        <span style={{ color: "#818cf8" }}>({user?.role})</span>
      </div>

      <button style={styles.logoutBtn} onClick={handleLogout}>
        🚪 Logout
      </button>
    </div>
  );
}
