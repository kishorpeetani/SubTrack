import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import Icon from "../components/Icon.jsx";

const Settings = () => {
  const { user, updateProfile, changePassword, signOut } = useAuth();

  const [activeTab, setActiveTab] = useState("profile");
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    avatar: "",
  });
  const [preferences, setPreferences] = useState({
    currency: "INR",
    reminderDays: 3,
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
    <div className="settings-page page-stack">
      <div className="page-title-row settings-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="muted">
            Profile, preferences, and security in one polished workspace.
          </p>
        </div>
      </div>

      {message && <div className="toast-message small success">{message}</div>}
      {error && <div className="toast-message small error">{error}</div>}

      <div className="settings-shell">
        <aside className="settings-nav card">
          {[
            { id: "profile", title: "Profile", icon: "User" },
            {
              id: "preferences",
              title: "Preferences",
              icon: "SlidersHorizontal",
            },
            { id: "security", title: "Security", icon: "ShieldCheck" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`settings-tab${activeTab === tab.id ? " active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon name={tab.icon} size={18} strokeWidth={1.75} />
              {tab.title}
            </button>
          ))}
        </aside>

        <div className="settings-content">
          {activeTab === "profile" && (
            <div className="card settings-card">
              <h2>Profile</h2>
              <form onSubmit={handleProfileSubmit} className="settings-form">
                <div className="avatar-row">
                  <div
                    className="avatar-preview"
                    style={{ backgroundImage: `url(${avatarUrl})` }}
                  />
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
                    readOnly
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
                    readOnly
                  />
                </label>
              </form>
            </div>
          )}

          {activeTab === "preferences" && (
            <div className="card settings-card">
              <h2>Preferences</h2>
              <div className="settings-form">
                <label className="field">
                  <span>Currency</span>
                  <select
                    value={preferences.currency}
                    onChange={(e) =>
                      setPreferences({
                        ...preferences,
                        currency: e.target.value,
                      })
                    }
                  >
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </label>
                <label className="field">
                  <span>Default reminder days</span>
                  <input
                    type="number"
                    min="1"
                    value={preferences.reminderDays}
                    onChange={(e) =>
                      setPreferences({
                        ...preferences,
                        reminderDays: Number(e.target.value),
                      })
                    }
                  />
                </label>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="card settings-card">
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
                <button
                  className="primary-button"
                  type="submit"
                  disabled={loading}
                >
                  Change password
                </button>
              </form>
              <div className="security-actions">
                <button
                  className="ghost-button"
                  type="button"
                  onClick={signOut}
                >
                  Logout everywhere
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
