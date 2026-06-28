const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const displayDate = (value) => (value ? new Date(value).toLocaleDateString() : "-");

const SubscriptionDetail = ({ item, onClose }) => {
  if (!item) return null;

  const fields = [
    ["Category", item.category],
    ["Price", formatCurrency(item.price)],
    ["Billing cycle", item.billingCycle],
    ["Start date", displayDate(item.startDate)],
    ["Next billing", displayDate(item.nextBillingDate)],
    ["Payment method", item.paymentMethod || "-"],
    ["Website", item.website || "-"],
    ["Notes", item.notes || "-"],
  ];

  return (
    <div className="modal-panel card">
      <div className="section-header">
        <div>
          <h3>{item.name}</h3>
          <span className={`status-badge ${item.status || "active"}`}>{item.status || "active"}</span>
        </div>
        <button className="icon-button close-button" onClick={onClose} aria-label="Close">
          x
        </button>
      </div>

      <div className="detail-grid">
        {fields.map(([label, value]) => (
          <div key={label} className="detail-field">
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SubscriptionDetail;
