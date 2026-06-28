import { NavLink } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

const navItems = [
  { path: "/", label: "Home" },
  { path: "/dashboard", label: "Dashboard" },
  { path: "/subscriptions", label: "Subscriptions" },
  { path: "/analytics", label: "Analytics" },
  { path: "/reports", label: "Reports" },
  { path: "/notifications", label: "Notifications" },
  { path: "/settings", label: "Settings" },
];

const Sidebar = ({ open = false, onNavigate }) => {
  const { signOut } = useAuth();

  return (
    <aside className={`sidebar${open ? " open" : ""}`}>
      <div className="brand">
        <span className="brand-mark">S</span>
        <span>SubTrack</span>
      </div>
      <nav className="nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            onClick={onNavigate}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <NavLink className="primary-button" to="/subscriptions" onClick={onNavigate}>
          New subscription
        </NavLink>
        <button className="ghost-button" onClick={signOut}>
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
