import { useEffect, useMemo, useState } from "react";
import api from "../api/axios.js";
import {
  downloadCsvReport,
  downloadPdfReport,
  formatCurrency,
} from "../utils/reportUtils.js";
import Icon from "../components/Icon.jsx";

const Reports = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [reportType, setReportType] = useState("monthly");
  const [range, setRange] = useState("Last 30 days");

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
      upcomingRenewals: subscriptions.filter((sub) => {
        if (!sub.nextBillingDate) return false;
        const next = new Date(sub.nextBillingDate);
        const now = new Date();
        const soon = new Date();
        soon.setDate(now.getDate() + 7);
        return next >= now && next <= soon;
      }).length,
      totalSubscriptions: subscriptions.length,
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
    <div className="page-stack reports-page">
      {message && <div className="toast-message small success">{message}</div>}

      <div className="card report-panel">
        <div className="panel-header">
          <div>
            <h1 className="page-title">Export Reports</h1>
            <p className="muted">
              Download subscription summaries and reports instantly.
            </p>
          </div>
        </div>
        <div className="report-form">
          <div className="report-filters">
            <select value={range} onChange={(e) => setRange(e.target.value)}>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
              <option>Year to date</option>
            </select>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option value="monthly">Monthly summary</option>
              <option value="annual">Annual summary</option>
              <option value="renewals">Renewal schedule</option>
            </select>
          </div>
          <div className="report-actions">
            <button
              className="ghost-button"
              onClick={exportCsv}
              disabled={loading}
            >
              <Icon name="Download" size={18} />
              Export CSV
            </button>
            <button
              className="primary-button"
              onClick={exportPdf}
              disabled={loading}
            >
              <Icon name="Download" size={18} />
              Export PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
