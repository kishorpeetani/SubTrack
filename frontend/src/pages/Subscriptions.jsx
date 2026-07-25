import { useEffect, useMemo, useState } from "react";
import api from "../api/axios.js";
import SubscriptionForm from "../components/SubscriptionForm.jsx";
import SubscriptionDetail from "../components/SubscriptionDetail.jsx";
import Icon from "../components/Icon.jsx";
import ConfirmationModal from "../components/ConfirmationModal.jsx";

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
  ["renewal_asc", "Next renewal"],
  ["price_desc", "Highest price"],
  ["price_asc", "Lowest price"],
  ["createdAt_desc", "Recently added"],
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const displayDate = (value) =>
  value ? new Date(value).toLocaleDateString() : "-";

const daysUntil = (dateValue) => {
  if (!dateValue) return "-";
  const date = new Date(dateValue);
  const now = new Date();
  const diff = Math.ceil((date - now) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return "Today";
  return `in ${diff}d`;
};

const Subscriptions = () => {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({
    q: "",
    category: "All",
    status: "All",
    sort: "createdAt_desc",
    view: localStorage.getItem("subtrack_view") || "grid",
    archived: "false",
  });
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showDelete, setShowDelete] = useState(null);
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
      setMessage(
        err.response?.data?.message || "Unable to load subscriptions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, [params]);

  const updateFilter = (name, value) => {
    setFilters((current) => ({ ...current, [name]: value }));
    if (name === "view") {
      try {
        localStorage.setItem("subtrack_view", value);
      } catch (e) {
        console.warn("Could not persist view preference");
      }
    }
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
    setShowDelete(null);
    try {
      await api.delete(`/subscriptions/${subscription._id}`);
      setMessage("Subscription deleted.");
      setDetail(null);
      fetchSubscriptions();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to delete subscription."
      );
    }
  };

  const handleRenew = async (subscription) => {
    try {
      await api.put(`/subscriptions/${subscription._id}/renew`);
      setMessage(`${subscription.name} renewed.`);
      fetchSubscriptions();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to renew subscription."
      );
    }
  };

  const handleCancel = async (subscription) => {
    try {
      await api.put(`/subscriptions/${subscription._id}/cancel`);
      setMessage(`${subscription.name} cancelled.`);
      fetchSubscriptions();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to cancel subscription."
      );
    }
  };

  const handleArchive = async (subscription) => {
    try {
      await api.put(`/subscriptions/${subscription._id}/archive`);
      setMessage(`${subscription.name} archived.`);
      fetchSubscriptions();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to archive subscription."
      );
    }
  };

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(""), 2400);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div className="page-stack subscriptions-page">
      {message && <div className="toast-message small success">{message}</div>}

      <div className="subscriptions-toolbar">
        <div className="toolbar-row">
          <h1 className="page-title">Subscriptions</h1>
          <div className="toolbar-actions">
            <div className="search-field">
              <Icon name="Search" size={18} strokeWidth={2} />
              <input
                placeholder="Search"
                value={filters.q}
                onChange={(e) => updateFilter("q", e.target.value)}
              />
            </div>
            <div className="toolbar-filters">
              <select
                value={filters.category}
                onChange={(e) => updateFilter("category", e.target.value)}
              >
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </div>
            <button className="primary-button" onClick={openCreate}>
              <Icon name="Plus" size={18} strokeWidth={2.5} />
              Add Subscription
            </button>
          </div>
        </div>
        <div className="toolbar-row">
          <div className="toolbar-secondary-filters">
            <select
              value={filters.status}
              onChange={(e) => updateFilter("status", e.target.value)}
            >
              {statuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
            <select
              value={filters.sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
            >
              {sortOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="view-toggle">
            <button
              type="button"
              className={`icon-button${
                filters.view === "grid" ? " active" : ""
              }`}
              onClick={() => updateFilter("view", "grid")}
              title="Grid view"
            >
              <Icon name="Grid" size={18} />
            </button>
            <button
              type="button"
              className={`icon-button${
                filters.view === "table" ? " active" : ""
              }`}
              onClick={() => updateFilter("view", "table")}
              title="Table view"
            >
              <Icon name="Table" size={18} />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="cards-grid">
          {[1, 2, 3, 4].map((index) => (
            <div
              key={index}
              className="card skeleton-rect"
              style={{ minHeight: 160 }}
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="card empty-state">
          <h3>No subscriptions found</h3>
          <p className="muted">
            Add your first subscription or refine your filters.
          </p>
        </div>
      ) : filters.view === "table" ? (
        <div className="card subscriptions-table">
          <div className="table-head subscription-row">
            <div>Service</div>
            <div>Category</div>
            <div>Price</div>
            <div>Renewal</div>
            <div>Status</div>
            <div>Actions</div>
          </div>
          {items.map((subscription) => (
            <div key={subscription._id} className="subscription-row">
              <button
                className="service-cell"
                onClick={() => setDetail(subscription)}
              >
                <span className="service-logo">
                  {subscription.name?.[0]?.toUpperCase() || "S"}
                </span>
                <span>
                  <strong>{subscription.name}</strong>
                  <small>{subscription.billingCycle || "Monthly"}</small>
                </span>
              </button>
              <div>{subscription.category || "Others"}</div>
              <div>{formatCurrency(subscription.price)}</div>
              <div>{displayDate(subscription.nextBillingDate)}</div>
              <div>
                <span
                  className={`status-badge ${subscription.status || "active"}`}
                >
                  {subscription.status || "active"}
                </span>
              </div>
              <div className="row-actions">
                <button
                  className="ghost-button compact"
                  onClick={() => handleRenew(subscription)}
                >
                  Renew
                </button>
                <button
                  className="ghost-button compact"
                  onClick={() => setShowDelete(subscription)}
                >
                  Delete
                </button>
                <button
                  className="ghost-button compact"
                  onClick={() => openEdit(subscription)}
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="subscriptions-grid">
          {items.map((subscription) => (
            <div key={subscription._id} className="card subscription-card">
              <div className="subscription-card-top">
                <span className="service-logo large">
                  {subscription.name?.[0]?.toUpperCase() || "S"}
                </span>
                <span
                  className={`status-badge ${subscription.status || "active"}`}
                >
                  {subscription.status || "active"}
                </span>
              </div>
              <div className="subscription-card-body">
                <h3>{subscription.name}</h3>
                <p className="muted">{subscription.category || "Others"}</p>
                <div className="subscription-card-meta">
                  <span>
                    {formatCurrency(subscription.price)} /{" "}
                    {subscription.billingCycle || "month"}
                  </span>
                  <span>{daysUntil(subscription.nextBillingDate)}</span>
                </div>
              </div>
              <div className="subscription-card-actions">
                <button
                  className="icon-button"
                  onClick={() => openEdit(subscription)}
                  title="Edit"
                >
                  <Icon name="Pencil" size={16} />
                </button>
                <button
                  className="icon-button"
                  onClick={() => handleRenew(subscription)}
                  title="Renew"
                >
                  <Icon name="RefreshCw" size={16} />
                </button>
                <button
                  className="icon-button"
                  onClick={() => setShowDelete(subscription)}
                  title="Delete"
                >
                  <Icon name="Trash2" size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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
        <div
          className="modal"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && setDetail(null)}
        >
          <SubscriptionDetail
            item={detail}
            onClose={() => setDetail(null)}
            onDelete={() => setShowDelete(detail)}
            onEdit={() => {
              setDetail(null);
              openEdit(detail);
            }}
          />
        </div>
      )}

      {showDelete && (
        <div
          className="modal"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && setShowDelete(null)}
        >
          <ConfirmationModal
            item={showDelete}
            onConfirm={() => handleDelete(showDelete)}
            onClose={() => setShowDelete(null)}
          />
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
