import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";

const Settings = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    avatar: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        email: user.email || "",
        avatar: user.avatar || "",
      });
    }
  }, [user]);

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setProfileForm((current) => ({
        ...current,
        avatar: reader.result || "",
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await updateProfile(profileForm);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update profile.");
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(""), 2500);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await changePassword(passwordForm);
      setMessage("Password changed successfully.");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to change password.");
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(""), 2500);
    }
  };

  const avatarUrl =
    profileForm.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      profileForm.name || "User"
    )}&background=6366F1&color=ffffff`;

  return (
    <div>
      <div className="page-title-row">
        <h1 className="page-title">Profile & Settings</h1>
        <button
          className={`icon-button theme-toggle ${theme === "dark" ? "sun" : "moon"}`}
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Light mode" : "Dark mode"}
        >
          <span />
        </button>
      </div>

      {message && <div className="toast-message small success">{message}</div>}
      {error && <div className="toast-message small error">{error}</div>}

      <div className="grid-2 settings-grid">
        <div className="card glass settings-card">
          <h2>Profile</h2>
          <form onSubmit={handleProfileSubmit} className="settings-form">
            <div className="avatar-row">
              <div
                className="avatar-preview"
                style={{ backgroundImage: `url(${avatarUrl})` }}
              />
              <div>
                <label className="field-label">Profile photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                />
              </div>
            </div>
            <label className="field">
              <span>Name</span>
              <input
                value={profileForm.name}
                name="name"
                onChange={(e) =>
                  setProfileForm({ ...profileForm, name: e.target.value })
                }
                required
              />
            </label>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={profileForm.email}
                name="email"
                onChange={(e) =>
                  setProfileForm({ ...profileForm, email: e.target.value })
                }
                required
              />
            </label>
            <button className="primary-button" type="submit" disabled={loading}>
              Save profile
            </button>
          </form>
        </div>

        <div className="card glass settings-card">
          <h2>Security</h2>
          <form onSubmit={handlePasswordSubmit} className="settings-form">
            <label className="field">
              <span>Current password</span>
              <input
                type="password"
                value={passwordForm.currentPassword}
                name="currentPassword"
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    currentPassword: e.target.value,
                  })
                }
                required
              />
            </label>
            <label className="field">
              <span>New password</span>
              <input
                type="password"
                value={passwordForm.newPassword}
                name="newPassword"
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    newPassword: e.target.value,
                  })
                }
                required
              />
            </label>
            <label className="field">
              <span>Confirm new password</span>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                name="confirmPassword"
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    confirmPassword: e.target.value,
                  })
                }
                required
              />
            </label>
            <button className="primary-button" type="submit" disabled={loading}>
              Change password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;
