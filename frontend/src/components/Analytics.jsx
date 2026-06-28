import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const Analytics = ({ trend = [], loading = false }) => {
  return (
    <section className="analytics card glass">
      <div className="section-header">
        <div>
          <h3>Spending overview</h3>
          <p className="muted">Renewal value across recent months</p>
        </div>
      </div>
      {loading ? (
        <div className="skeleton-rect chart-skeleton" />
      ) : trend.length ? (
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={trend} margin={{ top: 18, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
            <XAxis dataKey="name" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} width={42} />
            <Tooltip formatter={(value) => `₹${Number(value).toFixed(2)}`} />
            <Line type="monotone" dataKey="value" stroke="#6366F1" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="empty-state compact">
          <h3>No chart data</h3>
          <p className="muted">Add subscriptions to see spending trends.</p>
        </div>
      )}
    </section>
  );
};

export default Analytics;
