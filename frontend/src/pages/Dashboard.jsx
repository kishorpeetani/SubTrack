import { useEffect, useState } from "react";
import api from "../api/axios.js";
import DashboardCards from "../components/DashboardCards.jsx";
import Analytics from "../components/Analytics.jsx";
import Notifications from "../components/Notifications.jsx";
import RecentSubscriptions from "../components/RecentSubscriptions.jsx";

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [recent, setRecent] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const [analyticsRes, subscriptionsRes, notificationsRes] = await Promise.all([
          api.get("/analytics"),
          api.get("/subscriptions", { params: { sort: "createdAt_desc", limit: 5 } }),
          api.get("/notifications"),
        ]);
        setAnalytics(analyticsRes.data.data);
        setRecent(subscriptionsRes.data.data || []);
        setNotifications(notificationsRes.data.data || []);
      } catch (error) {
        setAnalytics(null);
        setRecent([]);
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <div className="page-stack">
      <DashboardCards summary={analytics?.summary} loading={loading} />

      <div className="grid-2">
        <Analytics trend={analytics?.trend || []} loading={loading} />
        <div className="stack">
          <Notifications items={notifications} />
          <RecentSubscriptions items={recent} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
