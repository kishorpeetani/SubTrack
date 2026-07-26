import { NavLink } from "react-router-dom";
import Icon from "./Icon.jsx";
import { mobileNavItems } from "./navigation.js";

const BottomNav = () => (
  <nav className="bottom-nav" aria-label="Primary mobile navigation">
    {mobileNavItems.map((item) => (
      <NavLink
        key={item.path}
        to={item.path}
        className={({ isActive }) =>
          `bottom-nav-link${isActive ? " active" : ""}`
        }
        end={item.path === "/"}
      >
        <Icon name={item.icon} size={20} strokeWidth={1.9} />
        <span>{item.label}</span>
      </NavLink>
    ))}
  </nav>
);

export default BottomNav;
