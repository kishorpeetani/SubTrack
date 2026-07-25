import { NavLink } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import Icon from "./Icon.jsx";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { path: "/subscriptions", label: "Subscriptions", icon: "CreditCard" },
  { path: "/analytics", label: "Analytics", icon: "BarChart3" },
  { path: "/calendar", label: "Calendar", icon: "CalendarDays" },
  { path: "/reports", label: "Reports", icon: "FileText" },
  { path: "/settings", label: "Settings", icon: "Settings" },
];

const Sidebar = ({ open = false, onNavigate }) => {
  const { signOut, user } = useAuth();

  return (
    <aside className={`sidebar${open ? " open" : ""}`} data-tauri-drag-region>
      <div className="brand">
        <span className="brand-mark">
          <Icon name="spark" size={18} />
        </span>
        <span>SubTrack</span>
      </div>
      <nav className="nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            <Icon name={item.icon} size={18} strokeWidth={1.75} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-profile">
          <div className="profile-avatar">
            {user?.name?.[0]?.toUpperCase() || "S"}
          </div>
          <div className="profile-name">{user?.name || "Guest"}</div>
        </div>
        <button className="ghost-button compact" onClick={signOut}>
          <Icon name="LogOut" size={18} strokeWidth={1.75} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
