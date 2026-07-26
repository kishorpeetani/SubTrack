import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import NotificationBell from "./NotificationBell.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { AppButton, AppInput } from "./ui.jsx";
import { primaryNavItems } from "./navigation.js";

const Navbar = () => {
  const [query, setQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const profileRef = useRef(null);

  useEffect(() => {
    const nextQuery = new URLSearchParams(location.search).get("q") || "";
    setQuery(nextQuery);
  }, [location.search]);

  useEffect(() => {
    const handleOutside = (event) => {
      if (
        profileOpen &&
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [profileOpen]);

  const handleSearch = (event) => {
    event.preventDefault();
    const nextQuery = query.trim();
    navigate(
      nextQuery
        ? `/subscriptions?q=${encodeURIComponent(nextQuery)}`
        : "/subscriptions"
    );
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          <button
            className="brand-pill"
            type="button"
            onClick={() => navigate("/")}
          >
            SubTrack
          </button>
          <nav className="top-nav" aria-label="Primary navigation">
            {primaryNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `top-nav-link${isActive ? " active" : ""}`
                }
                end={item.path === "/"}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="topbar-right">
          <form className="topbar-search" onSubmit={handleSearch}>
            <AppInput
              icon="Search"
              placeholder="Search subscriptions"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </form>
          <AppButton
            variant="primary"
            size="sm"
            icon="Plus"
            onClick={() => navigate("/subscriptions")}
          >
            Add
          </AppButton>
          <NotificationBell />
          <div className="profile-menu" ref={profileRef}>
            <button
              className="navbar-avatar"
              type="button"
              onClick={() => setProfileOpen((current) => !current)}
              aria-label="Open profile menu"
            >
              {user?.name?.[0]?.toUpperCase() || "S"}
            </button>
            {profileOpen && (
              <div className="profile-dropdown card">
                <div className="profile-dropdown-head">
                  <strong>{user?.name || "Guest"}</strong>
                  <span>{user?.email || "Personal workspace"}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/settings");
                  }}
                >
                  Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/settings");
                  }}
                >
                  Notification preferences
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    signOut();
                    navigate("/login");
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
