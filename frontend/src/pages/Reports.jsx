import { useEffect, useMemo, useState } from "react";
import api from "../api/axios.js";
import {
  downloadCsvReport,
  downloadPdfReport,
  formatCurrency,
} from "../utils/reportUtils.js";

const Reports = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const response = await api.get("/subscriptions");
      setSubscriptions(response.data.data || []);
    } catch (error) {
      setSubscriptions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const summary = useMemo(() => {
    const monthlySpend = subscriptions.reduce((sum, sub) => {
      const cycleMap = {
        Monthly: 1,
        Quarterly: 3,
        "Half Yearly": 6,
        Yearly: 12,
      };
      const months = cycleMap[sub.billingCycle] || 1;
      const monthly = (sub.price || 0) / months;
      return sum + monthly;
    }, 0);

    return {
      monthlySpend,
      yearlySpend: monthlySpend * 12,
      totalSubscriptions: subscriptions.length,
      upcomingRenewals: subscriptions.filter((sub) => {
        if (!sub.nextBillingDate) return false;
        const next = new Date(sub.nextBillingDate);
        const now = new Date();
        const soon = new Date();
        soon.setDate(now.getDate() + 7);
        return next >= now && next <= soon;
      }).length,
    };
  }, [subscriptions]);

  const exportCsv = () => {
    downloadCsvReport(subscriptions);
    setMessage("CSV export started");
    setTimeout(() => setMessage(""), 2200);
  };

  const exportPdf = () => {
    downloadPdfReport(subscriptions, summary);
    setMessage("PDF export started");
    setTimeout(() => setMessage(""), 2200);
  };

  return (
    <div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="muted">
            Download subscription reports and export summaries directly.
          </p>
        </div>
        <div className="report-actions">
          <button
            className="ghost-button"
            onClick={exportCsv}
            disabled={loading}
          >
            Export CSV
          </button>
          <button
            className="primary-button fit"
            onClick={exportPdf}
            disabled={loading}
          >
            Export PDF
          </button>
        </div>
      </div>

      {message && <div className="toast-message small">{message}</div>}

      <div className="cards-grid">
        <div className="card glass report-card">
          <div className="muted">Total monthly spend</div>
          <div className="report-value">
            {formatCurrency(summary.monthlySpend)}
          </div>
        </div>
        <div className="card glass report-card">
          <div className="muted">Total yearly spend</div>
          <div className="report-value">
            {formatCurrency(summary.yearlySpend)}
          </div>
        </div>
        <div className="card glass report-card">
          <div className="muted">Subscriptions tracked</div>
          <div className="report-value">{summary.totalSubscriptions}</div>
        </div>
        <div className="card glass report-card">
          <div className="muted">Renewals coming</div>
          <div className="report-value">{summary.upcomingRenewals}</div>
        </div>
      </div>

      <div className="card glass report-table-card">
        <div className="table-header">
          <h3>Subscriptions export preview</h3>
          <p className="muted">
            Service, price, renewal date and status are included in reports.
          </p>
        </div>
        {loading ? (
          <div className="cards-grid">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="card skeleton-rect"
                style={{ height: 86 }}
              />
            ))}
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="empty-state">
            <h3>No subscriptions yet</h3>
            <p className="muted">
              Add subscriptions to start exporting and generating reports.
            </p>
          </div>
        ) : (
          <div className="report-table">
            <div className="table-row table-head">
              <div>Service</div>
              <div>Price</div>
              <div>Renewal</div>
              <div>Status</div>
            </div>
            {subscriptions.map((sub) => (
              <div key={sub._id} className="table-row">
                <div>{sub.name}</div>
                <div>{formatCurrency(sub.price)}</div>
                <div>
                  {sub.nextBillingDate
                    ? new Date(sub.nextBillingDate).toLocaleDateString()
                    : "-"}
                </div>
                <div>{sub.status}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
