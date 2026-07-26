import Icon from "./Icon.jsx";
import { AppButton, EmptyState, SectionCard, StatusBadge } from "./ui.jsx";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const displayDate = (value) =>
  value ? new Date(value).toLocaleDateString() : "-";
const displayDateTime = (value) =>
  value ? new Date(value).toLocaleString() : "-";

const DetailField = ({ label, value }) => (
  <div className="detail-field">
    <span>{label}</span>
    <strong>{value || "-"}</strong>
  </div>
);

const SubscriptionDetail = ({
  item,
  onClose,
  onEdit,
  onDelete,
  onRenew,
  onCancel,
  onArchive,
}) => {
  if (!item) return null;

  return (
    <aside className="detail-drawer">
      <div className="drawer-header">
        <div className="drawer-title-row">
          <span className="service-logo large">
            {item.name?.[0]?.toUpperCase() || "S"}
          </span>
          <div>
            <h2>{item.name}</h2>
            <StatusBadge status={item.status || "active"}>
              {item.status || "active"}
            </StatusBadge>
          </div>
        </div>
        <button
          className="icon-button close-button"
          onClick={onClose}
          aria-label="Close"
        >
          <Icon name="X" size={18} />
        </button>
      </div>

      <div className="drawer-content">
        <SectionCard title="General Information" icon="Info">
          <div className="detail-grid">
            <DetailField label="Category" value={item.category || "Others"} />
            <DetailField label="Price" value={formatCurrency(item.price)} />
            <DetailField label="Payment method" value={item.paymentMethod} />
            <DetailField label="Website" value={item.website} />
            <DetailField label="Notes" value={item.notes} />
          </div>
        </SectionCard>

        <SectionCard title="Renewal Information" icon="RefreshCw">
          <div className="detail-grid">
            <DetailField label="Billing cycle" value={item.billingCycle} />
            <DetailField
              label="Start date"
              value={displayDate(item.startDate)}
            />
            <DetailField
              label="Next billing"
              value={displayDate(item.nextBillingDate)}
            />
          </div>
        </SectionCard>

        <SectionCard title="Reminder Settings" icon="Bell">
          <div className="detail-grid">
            <DetailField
              label="Reminder at"
              value={displayDateTime(item.reminderAt || item.nextReminderAt)}
            />
            <DetailField
              label="Timezone"
              value={item.timezone || "Asia/Kolkata"}
            />
          </div>
        </SectionCard>

        <SectionCard title="Billing History" icon="Receipt">
          <EmptyState
            icon="ReceiptText"
            title="No billing history yet"
            description="Renewal records will appear here as subscriptions are renewed."
          />
        </SectionCard>

        <SectionCard title="Reminder History" icon="History">
          <EmptyState
            icon="BellRing"
            title="No reminder history yet"
            description="Reminder delivery records will appear here after scheduled reminders run."
          />
        </SectionCard>

        <SectionCard title="Actions" icon="Zap">
          <div className="drawer-actions">
            <AppButton icon="Pencil" onClick={onEdit}>
              Edit
            </AppButton>
            <AppButton variant="secondary" icon="RefreshCw" onClick={onRenew}>
              Renew
            </AppButton>
            <AppButton
              variant="secondary"
              icon="PauseCircle"
              onClick={onCancel}
            >
              Cancel
            </AppButton>
            <AppButton variant="secondary" icon="Archive" onClick={onArchive}>
              Archive
            </AppButton>
            <AppButton variant="danger" icon="Trash2" onClick={onDelete}>
              Delete
            </AppButton>
          </div>
        </SectionCard>
      </div>
    </aside>
  );
};

export default SubscriptionDetail;
