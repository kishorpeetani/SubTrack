import { useEffect, useState } from "react";
import Icon from "./Icon.jsx";

const categories = [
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

const cycles = ["Monthly", "Quarterly", "Half Yearly", "Yearly"];

const buildDefaults = () => ({
  name: "",
  price: "",
  category: "Productivity",
  billingCycle: "Monthly",
  startDate: new Date().toISOString().slice(0, 10),
  nextBillingDate: "",
  reminderDate: new Date().toISOString().slice(0, 10),
  reminderTime: "09:00",
  paymentMethod: "",
  website: "",
  notes: "",
});

const toDateInput = (value) =>
  value ? new Date(value).toISOString().slice(0, 10) : "";
const toTimeInput = (value) =>
  value ? new Date(value).toTimeString().slice(0, 5) : "09:00";

const normalizeInitial = (initial) => {
  if (!initial) return buildDefaults();
  return {
    ...buildDefaults(),
    ...initial,
    startDate: toDateInput(initial.startDate),
    nextBillingDate: toDateInput(initial.nextBillingDate),
    reminderDate: toDateInput(initial.reminderAt || initial.nextReminderAt),
    reminderTime: toTimeInput(initial.reminderAt || initial.nextReminderAt),
  };
};

const SubscriptionForm = ({ initial = null, onClose, onSaved, api }) => {
  const [form, setForm] = useState(() => normalizeInitial(initial));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setForm(normalizeInitial(initial)), [initial]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const nextReminderAt = form.reminderDate
        ? new Date(
            `${form.reminderDate}T${form.reminderTime || "09:00"}:00`
          ).toISOString()
        : undefined;

      const payload = {
        ...form,
        price: Number(form.price),
        nextBillingDate: form.nextBillingDate || undefined,
        reminderAt: nextReminderAt,
      };
      const res = initial?._id
        ? await api.put(`/subscriptions/${initial._id}`, payload)
        : await api.post("/subscriptions", payload);
      onSaved(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save subscription.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-panel card">
      <div className="section-header">
        <h3>{initial ? "Edit subscription" : "Add subscription"}</h3>
        <button
          className="icon-button close-button"
          type="button"
          onClick={onClose}
          aria-label="Close"
        >
          <Icon name="X" size={18} />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="form-grid">
        <label className="field">
          <span>Service name</span>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </label>
        <label className="field">
          <span>Price</span>
          <input
            type="number"
            min="0"
            step="0.01"
            name="price"
            value={form.price}
            onChange={handleChange}
            required
          />
        </label>
        <label className="field">
          <span>Category</span>
          <select name="category" value={form.category} onChange={handleChange}>
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Billing cycle</span>
          <select
            name="billingCycle"
            value={form.billingCycle}
            onChange={handleChange}
          >
            {cycles.map((cycle) => (
              <option key={cycle}>{cycle}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Start date</span>
          <input
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            required
          />
        </label>
        <label className="field">
          <span>Next billing date</span>
          <input
            type="date"
            name="nextBillingDate"
            value={form.nextBillingDate}
            onChange={handleChange}
          />
        </label>
        <label className="field">
          <span>Reminder date</span>
          <input
            type="date"
            name="reminderDate"
            value={form.reminderDate}
            onChange={handleChange}
          />
        </label>
        <label className="field">
          <span>Reminder time</span>
          <input
            type="time"
            name="reminderTime"
            value={form.reminderTime}
            onChange={handleChange}
          />
        </label>
        <label className="field">
          <span>Payment method</span>
          <input
            name="paymentMethod"
            value={form.paymentMethod}
            onChange={handleChange}
          />
        </label>
        <label className="field full">
          <span>Website</span>
          <input
            name="website"
            value={form.website}
            onChange={handleChange}
            placeholder="https://example.com"
          />
        </label>
        <label className="field full">
          <span>Notes</span>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows="4"
          />
        </label>

        {error && <p className="form-error full">{error}</p>}

        <div className="modal-actions full">
          <button
            type="button"
            className="ghost-button"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="primary-button fit"
            disabled={loading}
          >
            {!loading && <Icon name="Plus" size={18} />}
            {loading ? "Saving..." : "Save subscription"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SubscriptionForm;
