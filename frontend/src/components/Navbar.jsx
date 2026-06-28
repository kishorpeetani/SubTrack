import { useState } from "react";
import NotificationBell from "./NotificationBell.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

const Navbar = ({ title = "Dashboard", onMenu }) => {
  const [query, setQuery] = useState("");
  const { theme, toggleTheme } = useTheme();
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
        <div>
          <div className="eyebrow">
            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </div>
          <h2 className="navbar-title">{title}</h2>
        </div>
      </div>
      <div className="navbar-right">
        <div className="search">
          <input
            placeholder="Search subscriptions, companies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button
          className={`icon-button theme-toggle ${theme === "dark" ? "sun" : "moon"}`}
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Light mode" : "Dark mode"}
        >
          <span />
        </button>
        <NotificationBell />
      </div>
    </header>
  );
};

export default Navbar;
