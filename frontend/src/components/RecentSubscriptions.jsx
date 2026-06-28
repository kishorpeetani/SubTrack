import { Link } from "react-router-dom";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const RecentSubscriptions = ({ items = [] }) => {
  return (
    <div className="card glass recent-subscriptions">
      <div className="section-header">
        <h3>Recent subscriptions</h3>
        <Link className="text-link" to="/subscriptions">
          View all
        </Link>
      </div>

      {!items.length ? (
        <div className="empty-state compact">
          <h3>No subscriptions yet</h3>
          <p className="muted">Add your first subscription to get started.</p>
        </div>
      ) : (
        <ul>
          {items.map((s) => (
            <li key={s._id} className="subscription-item">
              <div>
                <div className="subscription-name">{s.name}</div>
                <div className="muted">
                  {s.category || "Other"} · Renews{" "}
                  {s.nextBillingDate
                    ? new Date(s.nextBillingDate).toLocaleDateString()
                    : "-"}
                </div>
              </div>
              <div className="subscription-amount">{formatCurrency(s.price)}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default RecentSubscriptions;
