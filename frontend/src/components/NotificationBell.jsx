import { useEffect, useRef, useState } from "react";
import api from "../api/axios.js";
import Icon from "./Icon.jsx";

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toast, setToast] = useState("");
  const ref = useRef(null);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data.data || []);
      setUnreadCount(res.data.meta?.unreadCount || 0);
    } catch (error) {
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    const handleOutside = (event) => {
      if (open && ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
      }
    };
    window.addEventListener("click", handleOutside);
    return () => window.removeEventListener("click", handleOutside);
  }, [open]);

  const markAllRead = async () => {
    try {
      await api.put("/notifications/mark-all-read");
      await fetchNotifications();
      setToast("All notifications marked as read.");
      setTimeout(() => setToast(""), 2500);
    } catch (error) {
      setToast("Unable to update notifications.");
      setTimeout(() => setToast(""), 2500);
    }
  };

  return (
    <div className="notification-bell" ref={ref}>
      <button
        className="icon-button badge-button"
        onClick={() => setOpen((current) => !current)}
        aria-label="Notifications"
        title="Notifications"
      >
        <Icon name="Bell" size={18} strokeWidth={1.9} />
        {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
      </button>
      {open && (
        <div className="notification-dropdown card glass">
          <div className="dropdown-header">
            <strong>Notifications</strong>
            <button className="ghost-button compact" onClick={markAllRead}>
              Mark all read
            </button>
          </div>
          <div className="dropdown-list">
            {notifications.length === 0 && <div className="muted">No notifications yet.</div>}
            {notifications.slice(0, 5).map((note) => (
              <div key={note._id} className={`notification-item ${note.read ? "read" : ""}`}>
                <div>
                  <div className="notification-title">{note.title}</div>
                  <div className="muted">{new Date(note.createdAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {toast && <div className="toast-message">{toast}</div>}
    </div>
  );
};

export default NotificationBell;
