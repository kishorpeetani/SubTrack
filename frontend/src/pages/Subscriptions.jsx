import { useEffect, useMemo, useState } from "react";
import api from "../api/axios.js";
import SubscriptionForm from "../components/SubscriptionForm.jsx";
import SubscriptionDetail from "../components/SubscriptionDetail.jsx";

const categories = [
  "All",
  "Entertainment",
  "Music",
  "Productivity",
  "Cloud Services",
  "Education",
  "Shopping",
  "Gaming",
  "Finance",
  "Others",
];

const statuses = ["All", "active", "paused", "cancelled", "expired"];

const sortOptions = [
  ["createdAt_desc", "Recently added"],
  ["renewal_asc", "Renewal date"],
  ["price_desc", "Highest price"],
  ["price_asc", "Lowest price"],
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const displayDate = (value) => (value ? new Date(value).toLocaleDateString() : "-");

const Subscriptions = () => {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({
    q: "",
    category: "All",
    status: "All",
    archived: "false",
    sort: "createdAt_desc",
  });
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  const params = useMemo(
    () => ({
      q: filters.q || undefined,
      category: filters.category === "All" ? undefined : filters.category,
      status: filters.status === "All" ? undefined : filters.status,
      archived: filters.archived,
      sort: filters.sort,
      limit: 100,
    }),
    [filters]
  );

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const res = await api.get("/subscriptions", { params });
      setItems(res.data.data || []);
    } catch (err) {
      setItems([]);
      setMessage(err.response?.data?.message || "Unable to load subscriptions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, [params]);

  const updateFilter = (name, value) => {
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (subscription) => {
    setEditing(subscription);
    setShowForm(true);
  };

  const handleSaved = () => {
    setShowForm(false);
    setMessage("Subscription saved.");
    fetchSubscriptions();
  };

  const handleDelete = async (subscription) => {
    if (!confirm(`Delete ${subscription.name}?`)) return;
    try {
      await api.delete(`/subscriptions/${subscription._id}`);
      setMessage("Subscription deleted.");
      fetchSubscriptions();
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to delete subscription.");
    }
  };

  const handleRenew = async (subscription) => {
    try {
      await api.put(`/subscriptions/${subscription._id}/renew`);
      setMessage(`${subscription.name} renewed.`);
      fetchSubscriptions();
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to renew subscription.");
    }
  };

  const handleCancel = async (subscription) => {
    try {
      await api.put(`/subscriptions/${subscription._id}/cancel`);
      setMessage(`${subscription.name} cancelled.`);
      fetchSubscriptions();
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to cancel subscription.");
    }
  };

  const handleArchive = async (subscription) => {
    try {
      await api.put(`/subscriptions/${subscription._id}/archive`);
      setMessage(`${subscription.name} archived.`);
      fetchSubscriptions();
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to archive subscription.");
    }
  };

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(""), 2400);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div className="page-stack">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Subscriptions</h1>
          <p className="muted">Track recurring services, renewal dates, and spending.</p>
        </div>
        <button className="primary-button fit" onClick={openCreate}>
          Add subscription
        </button>
      </div>

      {message && <div className="toast-message small success">{message}</div>}

      <div className="card glass filters-bar">
        <input
          placeholder="Search by service or website"
          value={filters.q}
          onChange={(e) => updateFilter("q", e.target.value)}
        />
        <select value={filters.category} onChange={(e) => updateFilter("category", e.target.value)}>
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
        <select value={filters.status} onChange={(e) => updateFilter("status", e.target.value)}>
          {statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
        <select value={filters.archived} onChange={(e) => updateFilter("archived", e.target.value)}>
          <option value="false">Visible</option>
          <option value="true">Archived</option>
          <option value="all">All records</option>
        </select>
        <select value={filters.sort} onChange={(e) => updateFilter("sort", e.target.value)}>
          {sortOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="card glass table-card">
        {loading ? (
          <div className="table-loading">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton-rect" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <h3>No subscriptions found</h3>
            <p className="muted">Add your first subscription or adjust the filters.</p>
          </div>
        ) : (
          <div className="subscriptions-table">
            <div className="subscription-row table-head">
              <div>Service</div>
              <div>Category</div>
              <div>Price</div>
              <div>Renewal</div>
              <div>Status</div>
              <div>Actions</div>
            </div>
            {items.map((subscription) => (
              <div key={subscription._id} className="subscription-row">
                <button className="service-cell" onClick={() => setDetail(subscription)}>
                  <span className="service-logo">{subscription.name?.[0]?.toUpperCase() || "S"}</span>
                  <span>
                    <strong>{subscription.name}</strong>
                    <small>{subscription.paymentMethod || "No payment method"}</small>
                  </span>
                </button>
                <div>{subscription.category || "Others"}</div>
                <div>{formatCurrency(subscription.price)}</div>
                <div>{displayDate(subscription.nextBillingDate)}</div>
                <div>
                  <span className={`status-badge ${subscription.status || "active"}`}>
                    {subscription.status || "active"}
                  </span>
                </div>
                <div className="row-actions">
                  <button className="ghost-button compact" onClick={() => handleRenew(subscription)}>
                    Renew
                  </button>
                  {subscription.status === "active" && (
                    <button className="ghost-button compact" onClick={() => handleCancel(subscription)}>
                      Cancel
                    </button>
                  )}
                  {subscription.status === "cancelled" && !subscription.archived && (
                    <button className="ghost-button compact" onClick={() => handleArchive(subscription)}>
                      Archive
                    </button>
                  )}
                  <button className="ghost-button compact" onClick={() => openEdit(subscription)}>
                    Edit
                  </button>
                  <button className="ghost-button compact danger" onClick={() => handleDelete(subscription)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal" role="dialog" aria-modal="true">
          <SubscriptionForm
            initial={editing}
            api={api}
            onSaved={handleSaved}
            onClose={() => setShowForm(false)}
          />
        </div>
      )}

      {detail && (
        <div className="modal" role="dialog" aria-modal="true">
          <SubscriptionDetail item={detail} onClose={() => setDetail(null)} />
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
