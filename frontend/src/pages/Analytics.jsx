import { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import Icon from "../components/Icon.jsx";
import api from "../api/axios.js";

const colors = [
  "#6366F1",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#0EA5E9",
  "#8B5CF6",
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await api.get("/analytics");
        setData(res.data.data);
      } catch (err) {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const insights = useMemo(() => {
    if (!data) return [];
    const topCategory = data.categoryBreakdown?.[0] || {
      name: "Unknown",
      value: 0,
    };
    const highestExpense = data.categoryBreakdown?.reduce(
      (best, current) => (current.value > best.value ? current : best),
      topCategory
    );
    return [
      `${Math.round(
        (topCategory.value / (data.summary.monthlySpend || 1)) * 100
      )}% spent on ${topCategory.name}`,
      `Highest expense: ${highestExpense.name} ${formatCurrency(
        highestExpense.value
      )}`,
      `${data.summary.upcomingRenewalsCount ?? 0} renewal next week`,
    ];
  }, [data]);

  return (
    <div className="page-stack analytics-page">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Spending Analytics</h1>
          <p className="muted">
            Intelligent spending insights and renewal momentum.
          </p>
        </div>
      </div>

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
          <div className="grid-2 analytics-grid">
            <div className="card analytics-chart-card">
              <div className="panel-header">
                <h3 className="icon-title">
                  <Icon name="TrendingUp" size={18} strokeWidth={2} />
                  Monthly Trend
                </h3>
                <p className="muted">Your spend over the last 6 months.</p>
              </div>
              <div className="chart-frame">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={data.trend}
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
              </div>
            </div>

            <div className="card analytics-chart-card">
              <div className="panel-header">
                <h3 className="icon-title">
                  <Icon name="PieChart" size={18} strokeWidth={2} />
                  Category Breakdown
                </h3>
                <p className="muted">
                  Where your subscription budget is going.
                </p>
              </div>
              <div className="chart-frame donut-frame">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={data.categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={100}
                      paddingAngle={4}
                    >
                      {data.categoryBreakdown.map((entry, index) => (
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
            </div>
          </div>

          <div className="grid-2 analytics-grid bottom-grid">
            <div className="card heatmap-panel">
              <div className="panel-header">
                <h3 className="icon-title">
                  <Icon name="Activity" size={18} strokeWidth={2} />
                  Spending Heatmap
                </h3>
                <p className="muted">
                  Monthly pace of renewals and cost intensity.
                </p>
              </div>
              <div className="heatmap-list">
                {data.trend?.map((item) => (
                  <div key={item.name} className="heatmap-row">
                    <span>{item.name}</span>
                    <div className="heatmap-bar">
                      <div
                        className="heatmap-fill"
                        style={{
                          width: `${Math.min(
                            100,
                            (item.value / (data.summary.monthlySpend || 1)) *
                              100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card insights-panel">
              <div className="panel-header">
                <h3 className="icon-title">
                  <Icon name="Lightbulb" size={18} strokeWidth={2} />
                  Insights
                </h3>
                <p className="muted">
                  Actionable observations from your subscription data.
                </p>
              </div>
              <ul className="insights-list">
                {insights.map((insight) => (
                  <li key={insight} className="insight-item">
                    {insight}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      ) : (
        <div className="card empty-state">
          <h3>No analytics data</h3>
          <p className="muted">
            Add subscriptions to unlock intelligent insights.
          </p>
        </div>
      )}
    </div>
  );
};

export default Analytics;
