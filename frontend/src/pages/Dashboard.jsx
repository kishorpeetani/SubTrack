import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useNavigate } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import {
  AppButton,
  EmptyState,
  MetricCard,
  PageHeader,
  SectionCard,
} from "../components/ui.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import api from "../api/axios.js";

const chartColors = ["#5B5CEB", "#4F9CF9", "#10B981", "#F59E0B", "#EF4444"];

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
  const { user } = useAuth();
  const navigate = useNavigate();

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

  const miniCalendarDays = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 14 }).map((_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);
      const dueItems = subscriptions.filter((item) => {
        if (!item.nextBillingDate) return false;
        return (
          new Date(item.nextBillingDate).toDateString() === date.toDateString()
        );
      });
      return { date, dueItems };
    });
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
      <PageHeader
        title={`Good ${new Date().getHours() < 12 ? "morning" : "evening"}, ${
          user?.name?.split(" ")[0] || "there"
        }`}
        subtitle="Stay ahead of renewals and keep spend visible without opening a dozen apps."
        eyebrow="Overview"
        action={
          <div className="quick-actions">
            <AppButton icon="Plus" onClick={() => navigate("/subscriptions")}>
              Add Subscription
            </AppButton>
            <AppButton
              variant="secondary"
              icon="FileText"
              onClick={() => navigate("/reports")}
            >
              Export
            </AppButton>
          </div>
        }
      />

      <section className="cards-grid kpi-grid">
        <MetricCard
          icon="Wallet"
          title="Spent this month"
          value={formatCurrency(analytics?.summary?.monthlySpend)}
          supportingText="Recurring spend normalized monthly."
          trend="+12%"
        />
        <MetricCard
          icon="Clock3"
          title="Renewals due"
          value={
            analytics?.summary?.upcomingRenewalsCount ?? upcomingRenewals.length
          }
          supportingText={`Next renewal ${
            upcomingRenewals[0]
              ? dueText(upcomingRenewals[0].nextBillingDate)
              : "N/A"
          }`}
          tone="warning"
        />
        <MetricCard
          icon="CreditCard"
          title="Tracked subscriptions"
          value={subscriptions.length}
          supportingText="Active and recently added services."
          tone="success"
        />
      </section>

      <div className="grid-2 dashboard-grid">
        <SectionCard
          title="Spending Trend"
          subtitle="Your recurring cost trajectory over the last 6 months."
          icon="TrendingUp"
        >
          <div className="chart-frame">
            {loading ? (
              <div className="chart-skeleton" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart
                  data={analytics?.trend || []}
                  margin={{ top: 16, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="spendGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#5B5CEB"
                        stopOpacity={0.24}
                      />
                      <stop offset="95%" stopColor="#5B5CEB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    opacity={0.18}
                    vertical={false}
                  />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={(value) => formatCurrency(value)} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#5B5CEB"
                    strokeWidth={3}
                    fill="url(#spendGradient)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Upcoming Renewals"
          subtitle="The next services that will need attention."
          icon="BellRing"
        >
          <div className="timeline-list">
            {loading ? (
              [1, 2, 3, 4].map((index) => (
                <div key={index} className="timeline-item skeleton-rect" />
              ))
            ) : upcomingRenewals.length === 0 ? (
              <EmptyState
                icon="CalendarClock"
                title="No renewals found"
                description="Add subscriptions to see upcoming billing dates."
              />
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
                    <span>{formatCurrency(item.price)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      </div>

      <div className="grid-2 dashboard-grid">
        <SectionCard
          title="Category Breakdown"
          subtitle="A quick view of where your recurring budget goes."
          icon="PieChart"
        >
          {analytics?.categoryBreakdown?.length ? (
            <div className="dashboard-category">
              <div className="chart-frame donut-frame compact-chart">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={analytics.categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={84}
                      paddingAngle={4}
                    >
                      {analytics.categoryBreakdown.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={chartColors[index % chartColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-legend">
                {analytics.categoryBreakdown.slice(0, 5).map((entry, index) => (
                  <div className="legend-item" key={entry.name}>
                    <span
                      className="legend-dot"
                      style={{
                        background: chartColors[index % chartColors.length],
                      }}
                    />
                    <span>{entry.name}</span>
                    <span>{formatCurrency(entry.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              icon="PieChart"
              title="No categories yet"
              description="Your category mix appears after subscriptions are added."
            />
          )}
        </SectionCard>

        <SectionCard
          title="Mini Renewal Calendar"
          subtitle="A compact look at the next two weeks."
          icon="CalendarDays"
        >
          <div className="mini-calendar">
            {miniCalendarDays.map(({ date, dueItems }) => (
              <div
                className={`mini-calendar-day${
                  dueItems.length ? " has-renewal" : ""
                }`}
                key={date.toISOString()}
              >
                <span>
                  {date.toLocaleDateString(undefined, { weekday: "short" })}
                </span>
                <strong>{date.getDate()}</strong>
                {dueItems.length > 0 && <small>{dueItems.length} due</small>}
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid-2 dashboard-grid">
        <SectionCard
          title="Recent Activity"
          subtitle="The most relevant services currently in motion."
          icon="Activity"
        >
          <div className="recent-list">
            {loading ? (
              [1, 2, 3, 4].map((index) => (
                <div key={index} className="recent-item skeleton-rect" />
              ))
            ) : subscriptions.length === 0 ? (
              <EmptyState
                icon="CreditCard"
                title="Nothing here yet"
                description="Add subscriptions to populate the activity list."
              />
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
                          : "-"}
                      </div>
                    </div>
                  </div>
                  <span className="recent-price">
                    {formatCurrency(item.price)}
                  </span>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

export default Dashboard;
