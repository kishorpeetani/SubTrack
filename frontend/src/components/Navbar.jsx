import { useState } from "react";
import NotificationBell from "./NotificationBell.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import Icon from "./Icon.jsx";

const Navbar = ({ onMenu }) => {
  const [query, setQuery] = useState("");
  const { user } = useAuth();

  return (
    <header className="navbar card glass">
      <div className="navbar-left">
        <button
          className="icon-button menu-button"
          onClick={onMenu}
          aria-label="Toggle sidebar"
          title="Menu"
        >
          <span />
        </button>
      </div>
      <div className="navbar-right">
        <div className="search search-field">
          <Icon name="Search" size={18} strokeWidth={2} />
          <input
            placeholder="Search subscriptions, companies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <NotificationBell />
        <div className="navbar-avatar">
          {user?.name?.[0]?.toUpperCase() || "S"}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
