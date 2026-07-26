import { NavLink } from "react-router-dom";
import Icon from "./Icon.jsx";
import { primaryNavItems } from "./navigation.js";

const Sidebar = ({ open = false, collapsed = false, onNavigate, onCollapse }) => {
  return (
    <aside className={`sidebar${open ? " open" : ""}${collapsed ? " collapsed" : ""}`} data-tauri-drag-region>
      <div className="brand">
        <span className="brand-mark">
          <Icon name="Sparkles" size={18} strokeWidth={2} />
        </span>
        <span>SubTrack</span>
      </div>
      <nav className="nav">
        {primaryNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            title={collapsed ? item.label : undefined}
            end={item.path === "/"}
          >
            <Icon name={item.icon} size={18} strokeWidth={1.75} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button className="collapse-button" type="button" onClick={onCollapse} aria-label="Collapse sidebar">
          <Icon name={collapsed ? "PanelLeftOpen" : "PanelLeftClose"} size={18} strokeWidth={1.8} />
          <span>{collapsed ? "Expand" : "Collapse"}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
