import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api/axios.js";
import {
  EmptyState,
  MetricCard,
  PageHeader,
  SectionCard,
} from "../components/ui.jsx";

const colors = [
  "#5B5CEB",
  "#4F9CF9",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const cycleMonths = {
  Monthly: 1,
  Quarterly: 3,
  "Half Yearly": 6,
  Yearly: 12,
};

const Analytics = () => {
  const [data, setData] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const [analyticsRes, subscriptionsRes] = await Promise.all([
          api.get("/analytics"),
          api.get("/subscriptions", { params: { limit: 100 } }),
        ]);
        setData(analyticsRes.data.data);
        setSubscriptions(subscriptionsRes.data.data || []);
      } catch (err) {
        setData(null);
        setSubscriptions([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const expensiveServices = useMemo(() => {
    return [...subscriptions]
      .sort((a, b) => Number(b.price || 0) - Number(a.price || 0))
      .slice(0, 5);
  }, [subscriptions]);

  const cycleMix = useMemo(() => {
    const monthly = subscriptions.filter(
      (item) => item.billingCycle === "Monthly"
    ).length;
    const yearly = subscriptions.filter(
      (item) => item.billingCycle === "Yearly"
    ).length;
    return [
      { name: "Monthly", value: monthly },
      { name: "Yearly", value: yearly },
    ];
  }, [subscriptions]);

  const upcomingSpend = useMemo(() => {
    const now = new Date();
    const soon = new Date();
    soon.setDate(now.getDate() + 30);
    return subscriptions
      .filter(
        (item) =>
          item.nextBillingDate &&
          new Date(item.nextBillingDate) >= now &&
          new Date(item.nextBillingDate) <= soon
      )
      .reduce((sum, item) => sum + Number(item.price || 0), 0);
  }, [subscriptions]);

  const annualizedSpend = subscriptions.reduce((sum, item) => {
    const months = cycleMonths[item.billingCycle] || 1;
    return sum + (Number(item.price || 0) / months) * 12;
  }, 0);

  const insights = useMemo(() => {
    const top = expensiveServices[0];
    return [
      top
        ? `${top.name} is your highest-cost service at ${formatCurrency(
            top.price
          )}.`
        : "Add subscriptions to identify high-cost services.",
      `${formatCurrency(upcomingSpend)} is scheduled over the next 30 days.`,
      "Review paused or duplicate services monthly to reduce recurring waste.",
    ];
  }, [expensiveServices, upcomingSpend]);

  return (
    <div className="page-stack analytics-page">
      <PageHeader
        title="Analytics"
        subtitle="Understand spend, renewal pressure, and where you can simplify."
        eyebrow="Insights"
      />

      {loading ? (
        <div className="cards-grid">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="card skeleton-rect"
              style={{ minHeight: 160 }}
            />
          ))}
        </div>
      ) : data ? (
        <>
          <div className="cards-grid">
            <MetricCard
              icon="Wallet"
              title="Monthly spend"
              value={formatCurrency(data.summary?.monthlySpend)}
              supportingText="Current recurring run-rate."
              trend="+12%"
            />
            <MetricCard
              icon="CalendarClock"
              title="Upcoming spend"
              value={formatCurrency(upcomingSpend)}
              supportingText="Due over the next 30 days."
              tone="warning"
            />
            <MetricCard
              icon="Repeat"
              title="Annualized spend"
              value={formatCurrency(annualizedSpend)}
              supportingText="Projected from billing cycles."
              tone="success"
            />
            <MetricCard
              icon="CreditCard"
              title="Services tracked"
              value={subscriptions.length}
              supportingText="Across all categories."
            />
          </div>

          <div className="grid-2 analytics-grid">
            <SectionCard
              title="Monthly Trend"
              subtitle="Recurring cost momentum over time."
              icon="TrendingUp"
              className="analytics-chart-card"
            >
              <div className="chart-frame">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart
                    data={data.trend || []}
                    margin={{ top: 16, right: 8, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="analyticsGradient"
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
                        <stop
                          offset="95%"
                          stopColor="#5B5CEB"
                          stopOpacity={0}
                        />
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
                      fill="url(#analyticsGradient)"
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>

            <SectionCard
              title="Category Breakdown"
              subtitle="Where your budget is going."
              icon="PieChart"
              className="analytics-chart-card"
            >
              <div className="chart-frame donut-frame">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={data.categoryBreakdown || []}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={100}
                      paddingAngle={4}
                    >
                      {(data.categoryBreakdown || []).map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={colors[index % colors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-legend">
                {data.categoryBreakdown?.map((entry, index) => (
                  <div key={entry.name} className="legend-item">
                    <span
                      className="legend-dot"
                      style={{ background: colors[index % colors.length] }}
                    />
                    <span>{entry.name}</span>
                    <span>{formatCurrency(entry.value)}</span>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          <div className="grid-2 analytics-grid">
            <SectionCard
              title="Monthly vs Yearly"
              subtitle="Billing cadence mix."
              icon="Repeat"
            >
              <div className="chart-frame compact-chart">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={cycleMix}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      opacity={0.18}
                      vertical={false}
                    />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip />
                    <Bar dataKey="value" fill="#5B5CEB" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>

            <SectionCard
              title="Top Expensive Services"
              subtitle="Highest individual subscription costs."
              icon="ArrowUpRight"
            >
              <div className="recent-list">
                {expensiveServices.map((item) => (
                  <div className="recent-item" key={item._id}>
                    <div className="recent-left">
                      <span className="service-logo">
                        {item.name?.[0]?.toUpperCase() || "S"}
                      </span>
                      <div>
                        <div className="recent-name">{item.name}</div>
                        <div className="muted">{item.category || "Others"}</div>
                      </div>
                    </div>
                    <strong>{formatCurrency(item.price)}</strong>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          <div className="grid-2 analytics-grid">
            <SectionCard
              title="Upcoming Spending"
              subtitle="Near-term renewal pressure."
              icon="CalendarClock"
            >
              <div className="metric-value">
                {formatCurrency(upcomingSpend)}
              </div>
              <p className="muted">Expected renewals in the next 30 days.</p>
            </SectionCard>

            <SectionCard
              title="Savings Insights"
              subtitle="Practical observations from your subscription data."
              icon="Lightbulb"
            >
              <ul className="insights-list">
                {insights.map((insight) => (
                  <li key={insight} className="insight-item">
                    {insight}
                  </li>
                ))}
              </ul>
            </SectionCard>
          </div>
        </>
      ) : (
        <div className="section-card">
          <EmptyState
            icon="ChartNoAxesColumn"
            title="No analytics data"
            description="Add subscriptions to unlock intelligent insights."
          />
        </div>
      )}
    </div>
  );
};

export default Analytics;
