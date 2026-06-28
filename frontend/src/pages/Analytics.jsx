import { useEffect, useState } from "react";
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
  BarChart,
  Bar,
  CartesianGrid,
  Legend,
} from "recharts";
import api from "../api/axios.js";

const colors = ["#6366F1", "#10B981", "#F59E0B", "#EF4444", "#0EA5E9", "#8B5CF6"];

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

  return (
    <div className="page-stack">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="muted">Spending, categories, and renewal momentum.</p>
        </div>
      </div>

      {loading && (
        <div className="cards-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card skeleton-rect" style={{ height: 120 }} />
          ))}
        </div>
      )}

      {!loading && data && (
        <>
          <div className="cards-grid">
            <div className="card glass summary-card">
              <div className="summary-label">Monthly spend</div>
              <div className="summary-value">{formatCurrency(data.summary.monthlySpend)}</div>
            </div>
            <div className="card glass summary-card">
              <div className="summary-label">Yearly spend</div>
              <div className="summary-value">{formatCurrency(data.summary.yearlySpend)}</div>
            </div>
            <div className="card glass summary-card">
              <div className="summary-label">Active subscriptions</div>
              <div className="summary-value">{data.summary.activeCount}</div>
            </div>
            <div className="card glass summary-card">
              <div className="summary-label">Renewing soon</div>
              <div className="summary-value">{data.summary.upcomingRenewalsCount}</div>
            </div>
          </div>

          <div className="grid-2 analytics-grid">
            <div className="card glass analytics-chart-card">
              <div className="chart-card-title">Spending trend</div>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={data.trend} margin={{ top: 24, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={(value) => formatCurrency(value)} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Line type="monotone" dataKey="value" stroke="#6366F1" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="card glass analytics-chart-card">
              <div className="chart-card-title">Category distribution</div>
              <ResponsiveContainer width="100%" height={280}>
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
                      <Cell key={entry.name} fill={colors[index % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend layout="vertical" verticalAlign="middle" align="right" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card glass analytics-chart-card">
            <div className="chart-card-title">Spending by category</div>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={data.categoryBar} margin={{ top: 24, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="category" tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="amount" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {!loading && !data && (
        <div className="card empty-state">
          <h3>No analytics data</h3>
          <p className="muted">Add subscriptions to see analytics.</p>
        </div>
      )}
    </div>
  );
};

export default Analytics;
