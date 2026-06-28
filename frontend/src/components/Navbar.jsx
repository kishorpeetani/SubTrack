import { useTheme } from "../contexts/ThemeContext.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

const Navbar = () => {
  const { toggleTheme, theme } = useTheme();
  const { user, signOut } = useAuth();

  return (
    <div className="navbar">
      <div>
        <strong>SubTrack</strong>
        <span style={{ marginLeft: 12, color: "var(--muted)", fontSize: 14 }}>
          {theme === "dark" ? "Dark mode" : "Light mode"}
        </span>
      </div>
      <div>
        <button onClick={toggleTheme} type="button">
          Toggle theme
        </button>
        {user && (
          <button style={{ marginLeft: 12 }} onClick={signOut} type="button">
            Sign out
          </button>
        )}
      </div>
    </div>
  );
};

export default Navbar;
