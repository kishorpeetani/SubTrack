import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import Icon from "../components/Icon.jsx";
import { AppButton, PageHeader, SectionCard } from "../components/ui.jsx";

const settingsTabs = [
  { id: "general", title: "General", icon: "Settings" },
  { id: "notifications", title: "Notifications", icon: "Bell" },
  { id: "reminders", title: "Reminder Preferences", icon: "Clock3" },
  { id: "appearance", title: "Appearance", icon: "Palette" },
  { id: "account", title: "Account", icon: "User" },
];

const Settings = () => {
  const { user, updateProfile, changePassword, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState("general");
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    avatar: "",
  });
  const [preferences, setPreferences] = useState({
    currency: "INR",
    reminderDays: 3,
    emailReminders: true,
    weeklyDigest: false,
    theme: "system",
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
    )}&background=5B5CEB&color=ffffff`;

  return (
    <div className="settings-page page-stack">
      <PageHeader
        title="Profile"
        subtitle="Manage your account identity and the way SubTrack keeps you informed."
        eyebrow="Account"
      />

      {message && <div className="toast-message small success">{message}</div>}
      {error && <div className="toast-message small error">{error}</div>}

      <div className="settings-shell">
        <aside className="settings-nav section-card">
          {settingsTabs.map((tab) => (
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
          {activeTab === "general" && (
            <SectionCard
              title="General"
              subtitle="Workspace defaults and account identity."
              icon="Settings"
              className="settings-card"
            >
              <form onSubmit={handleProfileSubmit} className="settings-form">
                <div className="avatar-row">
                  <div
                    className="avatar-preview"
                    style={{ backgroundImage: `url(${avatarUrl})` }}
                  />
                  <div>
                    <strong>{profileForm.name || "User"}</strong>
                    <p className="muted">Primary SubTrack workspace owner.</p>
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
            </SectionCard>
          )}

          {activeTab === "notifications" && (
            <SectionCard
              title="Notifications"
              subtitle="Choose how SubTrack should contact you."
              icon="Bell"
              className="settings-card"
            >
              <div className="settings-form">
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={preferences.emailReminders}
                    onChange={(e) =>
                      setPreferences({
                        ...preferences,
                        emailReminders: e.target.checked,
                      })
                    }
                  />
                  <span>Email renewal reminders</span>
                </label>
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={preferences.weeklyDigest}
                    onChange={(e) =>
                      setPreferences({
                        ...preferences,
                        weeklyDigest: e.target.checked,
                      })
                    }
                  />
                  <span>Weekly spending digest</span>
                </label>
              </div>
            </SectionCard>
          )}

          {activeTab === "reminders" && (
            <SectionCard
              title="Reminder Preferences"
              subtitle="Default reminder behavior for new subscriptions."
              icon="Clock3"
              className="settings-card"
            >
              <div className="settings-form">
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
              </div>
            </SectionCard>
          )}

          {activeTab === "appearance" && (
            <SectionCard
              title="Appearance"
              subtitle="Visual preferences for the workspace."
              icon="Palette"
              className="settings-card"
            >
              <label className="field">
                <span>Theme</span>
                <select
                  value={preferences.theme}
                  onChange={(e) =>
                    setPreferences({ ...preferences, theme: e.target.value })
                  }
                >
                  <option value="system">System</option>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </label>
            </SectionCard>
          )}

          {activeTab === "account" && (
            <SectionCard
              title="Account"
              subtitle="Password and session controls."
              icon="User"
              className="settings-card"
            >
              <form onSubmit={handlePasswordSubmit} className="settings-form">
                <label className="field">
                  <span>Current password</span>
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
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
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    required
                  />
                </label>
                <AppButton type="submit" disabled={loading}>
                  Change password
                </AppButton>
              </form>
            </SectionCard>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
