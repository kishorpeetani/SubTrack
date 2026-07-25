import { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import Icon from "../components/Icon.jsx";
import api from "../api/axios.js";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const dueText = (dateString) => {
  if (!dateString) return "No date";
  const now = new Date();
  const due = new Date(dateString);
  const diff = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return `In ${diff} days`;
};

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  const upcomingRenewals = useMemo(() => {
    return subscriptions
      .filter((item) => item.nextBillingDate)
      .map((item) => ({
        ...item,
        nextBillingDate: new Date(item.nextBillingDate),
      }))
      .sort((a, b) => a.nextBillingDate - b.nextBillingDate)
      .slice(0, 5);
  }, [subscriptions]);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const [analyticsRes, subscriptionsRes] = await Promise.all([
          api.get("/analytics"),
          api.get("/subscriptions", { params: { limit: 20 } }),
        ]);
        setAnalytics(analyticsRes.data.data);
        setSubscriptions(subscriptionsRes.data.data || []);
      } catch (error) {
        setAnalytics(null);
        setSubscriptions([]);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <div className="page-stack dashboard-page">
      <section className="cards-grid kpi-grid">
        <div className="card kpi-card accent-indigo">
          <div className="kpi-icon">
            <Icon name="Wallet" size={20} strokeWidth={1.75} />
          </div>
          <div className="kpi-label">Spent this month</div>
          <div className="kpi-value">
            {formatCurrency(analytics?.summary?.monthlySpend)}
          </div>
          <div className="kpi-note muted">+12% vs last month</div>
        </div>
        <div className="card kpi-card accent-amber">
          <div className="kpi-icon">
            <Icon name="Clock3" size={20} strokeWidth={1.75} />
          </div>
          <div className="kpi-label">Renewals due</div>
          <div className="kpi-value">
            {analytics?.summary?.upcomingRenewalsCount ??
              upcomingRenewals.length}
          </div>
          <div className="kpi-note muted">
            Next renewal in{" "}
            {upcomingRenewals[0]
              ? dueText(upcomingRenewals[0].nextBillingDate)
              : "N/A"}
          </div>
        </div>
      </section>

      <div className="grid-2 dashboard-grid">
        <div className="card chart-panel">
          <div className="panel-header">
            <h3 className="icon-title">
              <Icon name="TrendingUp" size={18} strokeWidth={2} />
              Spending Trend
            </h3>
            <p>Last 6 months of recurring costs.</p>
          </div>
          <div className="chart-frame">
            {loading ? (
              <div className="chart-skeleton" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart
                  data={analytics?.trend || []}
                  margin={{ top: 16, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={(value) => formatCurrency(value)} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#7C3AED"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card timeline-panel">
          <div className="panel-header">
            <h3 className="icon-title">
              <Icon name="BellRing" size={18} strokeWidth={2} />
              Upcoming Renewals
            </h3>
            <p>Upcoming subscriptions sorted by due date.</p>
          </div>
          <div className="timeline-list">
            {loading ? (
              [1, 2, 3, 4].map((index) => (
                <div key={index} className="timeline-item skeleton-rect" />
              ))
            ) : upcomingRenewals.length === 0 ? (
              <div className="empty-state compact">
                <h3>No renewals found</h3>
                <p className="muted">
                  Add subscriptions to see upcoming billing dates.
                </p>
              </div>
            ) : (
              upcomingRenewals.map((item) => (
                <div key={item._id} className="timeline-item">
                  <div>
                    <div className="timeline-tag">
                      {dueText(item.nextBillingDate)}
                    </div>
                    <div className="timeline-title">{item.name}</div>
                  </div>
                  <div className="timeline-meta">
                    <span className="status-dot active" />
                    <span>{formatCurrency(item.price)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="dashboard-grid bottom-grid">
        <div className="card recent-panel">
          <div className="panel-header">
            <h3 className="icon-title">
              <Icon name="Receipt" size={18} strokeWidth={2} />
              Recent Subscriptions
            </h3>
            <p>Quick access to your newest recurring services.</p>
          </div>
          <div className="recent-list">
            {loading ? (
              [1, 2, 3, 4].map((index) => (
                <div key={index} className="recent-item skeleton-rect" />
              ))
            ) : subscriptions.length === 0 ? (
              <div className="empty-state compact">
                <h3>Nothing here yet</h3>
                <p className="muted">Add subscriptions to populate the list.</p>
              </div>
            ) : (
              subscriptions.slice(0, 5).map((item) => (
                <div key={item._id} className="recent-item">
                  <div className="recent-left">
                    <span className="service-logo">
                      {item.name?.[0]?.toUpperCase() || "S"}
                    </span>
                    <div>
                      <div className="recent-name">{item.name}</div>
                      <div className="muted">
                        Renews{" "}
                        {item.nextBillingDate
                          ? new Date(item.nextBillingDate).toLocaleDateString()
                          : "–"}
                      </div>
                    </div>
                  </div>
                  <div className="recent-actions">
                    <span className="recent-price">
                      {formatCurrency(item.price)}
                    </span>
                    <button className="icon-button" title="Edit">
                      <Icon name="Pencil" size={16} />
                    </button>
                    <button className="icon-button" title="Renew">
                      <Icon name="RefreshCw" size={16} />
                    </button>
                    <button className="icon-button" title="Delete">
                      <Icon name="Trash2" size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
