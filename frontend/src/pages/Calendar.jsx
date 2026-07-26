import { useEffect, useMemo, useState } from "react";
import api from "../api/axios.js";
import Icon from "../components/Icon.jsx";
import { EmptyState, PageHeader, SectionCard } from "../components/ui.jsx";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const Calendar = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const loadSubscriptions = async () => {
      setLoading(true);
      try {
        const res = await api.get("/subscriptions", { params: { limit: 100 } });
        setSubscriptions(res.data.data || []);
      } catch (err) {
        setSubscriptions([]);
      } finally {
        setLoading(false);
      }
    };
    loadSubscriptions();
  }, []);

  const today = useMemo(() => new Date(), []);
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const calendarCells = useMemo(() => {
    const result = [];
    for (let i = 0; i < firstDay; i += 1) {
      result.push(null);
    }
    for (let day = 1; day <= totalDays; day += 1) {
      const date = new Date(year, month, day);
      const dueItems = subscriptions.filter((item) => {
        if (!item.nextBillingDate) return false;
        const due = new Date(item.nextBillingDate);
        return (
          due.getFullYear() === year &&
          due.getMonth() === month &&
          due.getDate() === day
        );
      });
      result.push({ date, dueItems });
    }
    return result;
  }, [firstDay, month, subscriptions, totalDays, year]);

  const monthLabel = today.toLocaleString("default", { month: "long" });

  return (
    <div className="page-stack calendar-page">
      <PageHeader
        title="Calendar"
        subtitle="See upcoming renewals in a monthly planning view."
        eyebrow="Renewals"
      />

      <SectionCard className="calendar-panel">
        <div className="calendar-header">
          <div>
            <h2 className="section-title">{monthLabel}</h2>
            <p className="muted">{year}</p>
          </div>
          <div className="calendar-nav">
            <button className="icon-button">
              <Icon name="ChevronLeft" size={20} />
            </button>
            <button className="ghost-button compact">Today</button>
            <button className="icon-button">
              <Icon name="ChevronRight" size={20} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="calendar-grid skeleton-grid">
            {Array.from({ length: 35 }).map((_, index) => (
              <div key={index} className="calendar-cell skeleton-rect" />
            ))}
          </div>
        ) : (
          <div className="calendar-grid">
            {dayNames.map((name) => (
              <div key={name} className="calendar-cell calendar-weekday">
                {name}
              </div>
            ))}
            {calendarCells.map((cell, index) => (
              <button
                key={index}
                className={`calendar-cell ${
                  cell?.dueItems?.length ? "calendar-due" : ""
                } ${
                  cell?.date.toDateString() === today.toDateString()
                    ? "today"
                    : ""
                }`}
                type="button"
                onClick={() => cell?.dueItems?.length && setSelected(cell)}
                disabled={!cell}
              >
                {cell ? (
                  <>
                    <div className="calendar-day">{cell.date.getDate()}</div>
                    {cell.dueItems.slice(0, 2).map((item) => (
                      <div key={item._id} className="calendar-event active">
                        {item.name} • {formatCurrency(item.price)}
                      </div>
                    ))}
                    {cell.dueItems.length > 2 && (
                      <div className="calendar-event more">
                        +{cell.dueItems.length - 2} more
                      </div>
                    )}
                  </>
                ) : null}
              </button>
            ))}
          </div>
        )}
      </SectionCard>

      {!loading && subscriptions.length === 0 && (
        <SectionCard>
          <EmptyState
            icon="CalendarClock"
            title="No renewals on the calendar"
            description="Add subscriptions to populate renewal dates."
          />
        </SectionCard>
      )}

      {selected && (
        <div
          className="modal"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && setSelected(null)}
        >
          <div className="modal-panel card glass">
            <div className="modal-actions">
              <div>
                <div className="eyebrow">Renewal details</div>
                <h2>{selected.date.toDateString()}</h2>
              </div>
              <button
                className="icon-button close-button"
                onClick={() => setSelected(null)}
              >
                <Icon name="X" size={18} />
              </button>
            </div>
            <div className="calendar-detail-list">
              {selected.dueItems.map((item) => (
                <div key={item._id} className="calendar-detail-item">
                  <div>
                    <div className="recent-name">{item.name}</div>
                    <div className="muted">{item.category || "Other"}</div>
                  </div>
                  <div>
                    <div>{formatCurrency(item.price)}</div>
                    <div className="muted">
                      {item.billingCycle || "Monthly"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
