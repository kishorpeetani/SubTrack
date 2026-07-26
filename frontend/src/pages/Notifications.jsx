import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { AppButton, EmptyState, PageHeader, SectionCard } from "../components/ui.jsx";

const Notifications = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get("/notifications");
      setItems(res.data.data || []);
    } catch (error) {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      await fetchNotifications();
      setMessage("Marked read.");
      setTimeout(() => setMessage(""), 2200);
    } catch (error) {
      console.error(error);
    }
  };

  const markAll = async () => {
    try {
      await api.put("/notifications/mark-all-read");
      await fetchNotifications();
      setMessage("All notifications marked read.");
      setTimeout(() => setMessage(""), 2200);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="page-stack notifications-page-shell">
      <PageHeader
        title="Notifications"
        subtitle="Review subscription alerts and renewal updates."
        action={
          <AppButton variant="secondary" icon="CheckCheck" onClick={markAll}>
            Mark all as read
          </AppButton>
        }
      />

      {message && <div className="toast-message small">{message}</div>}

      <SectionCard title="Inbox" subtitle="Recent alerts from your subscription workspace." icon="Bell">
        {loading && (
          <div className="cards-grid">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="card skeleton-rect"
                style={{ height: 96 }}
              />
            ))}
          </div>
        )}

        {!loading && items.length === 0 && (
          <EmptyState
            icon="BellOff"
            title="No notifications yet"
            description="Your renewals and expired alerts will appear here."
          />
        )}

        {!loading && items.length > 0 && (
          <div className="notifications-list">
            {items.map((item) => (
              <div
                key={item._id}
                className={`notification-row ${item.read ? "read" : "unread"}`}
              >
                <div>
                  <div className="notification-title">{item.title}</div>
                  <div className="muted">{item.message}</div>
                </div>
                <div className="notification-actions">
                  {!item.read && (
                    <button
                      className="ghost-button"
                      onClick={() => markAsRead(item._id)}
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
};

export default Notifications;
