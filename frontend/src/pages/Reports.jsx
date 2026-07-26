import { useEffect, useMemo, useState } from "react";
import api from "../api/axios.js";
import {
  downloadCsvReport,
  downloadPdfReport,
  formatCurrency,
} from "../utils/reportUtils.js";
import {
  AppButton,
  MetricCard,
  PageHeader,
  SectionCard,
} from "../components/ui.jsx";
import Icon from "../components/Icon.jsx";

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

const Reports = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [reportType, setReportType] = useState("monthly");
  const [range, setRange] = useState("Last 30 days");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [includeAnalytics, setIncludeAnalytics] = useState(true);
  const [recentExports, setRecentExports] = useState([]);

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
      return sum + (sub.price || 0) / (cycleMap[sub.billingCycle] || 1);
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

  const rememberExport = (format) => {
    setRecentExports((current) =>
      [
        {
          id: `${format}-${Date.now()}`,
          format,
          range,
          reportType,
          createdAt: new Date(),
        },
        ...current,
      ].slice(0, 5)
    );
  };

  const exportCsv = () => {
    downloadCsvReport(subscriptions);
    rememberExport("CSV");
    setMessage("CSV export started");
    setTimeout(() => setMessage(""), 2200);
  };

  const exportPdf = () => {
    downloadPdfReport(subscriptions, summary);
    rememberExport("PDF");
    setMessage("PDF export started");
    setTimeout(() => setMessage(""), 2200);
  };

  return (
    <div className="page-stack reports-page">
      {message && <div className="toast-message small success">{message}</div>}

      <PageHeader
        title="Reports"
        subtitle="Export the subscriptions data you need, when you need it."
        eyebrow="Exports"
      />

      <div className="cards-grid">
        <MetricCard
          icon="Wallet"
          title="Monthly spend"
          value={formatCurrency(summary.monthlySpend)}
          supportingText="Normalized by billing cycle."
        />
        <MetricCard
          icon="CalendarClock"
          title="Upcoming renewals"
          value={summary.upcomingRenewals}
          supportingText="Due in the next 7 days."
          tone="warning"
        />
        <MetricCard
          icon="CreditCard"
          title="Subscriptions"
          value={summary.totalSubscriptions}
          supportingText="Included in exports."
          tone="success"
        />
      </div>

      <SectionCard
        title="Quick Export"
        subtitle="Fast downloads for CSV or PDF sharing."
        icon="Zap"
      >
        <div className="export-grid">
          <button type="button" onClick={exportCsv} disabled={loading}>
            <Icon name="FileSpreadsheet" size={20} />
            <strong>CSV</strong>
            <span>Spreadsheet-friendly subscription list.</span>
          </button>
          <button type="button" onClick={exportPdf} disabled={loading}>
            <Icon name="FileText" size={20} />
            <strong>PDF</strong>
            <span>Polished summary for sharing.</span>
          </button>
          <button type="button" disabled>
            <Icon name="Sheet" size={20} />
            <strong>Excel</strong>
            <span>Coming soon.</span>
          </button>
        </div>
      </SectionCard>

      <SectionCard
        title="Custom Report Generator"
        subtitle="Filter by time range, category, and status before exporting."
        icon="SlidersHorizontal"
      >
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
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {statuses.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <label className="check-row">
            <input
              type="checkbox"
              checked={includeAnalytics}
              onChange={(e) => setIncludeAnalytics(e.target.checked)}
            />
            <span>Include analytics summary</span>
          </label>
          <div className="report-actions">
            <AppButton icon="FileText" onClick={exportPdf} disabled={loading}>
              Generate Report
            </AppButton>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Recent Exports"
        subtitle="A quick history of the most recent export actions."
        icon="History"
      >
        <div className="mini-table">
          <div className="mini-row table-head">
            <div>Format</div>
            <div>Type</div>
            <div>Range</div>
            <div>Created</div>
          </div>
          {(recentExports.length
            ? recentExports
            : [
                {
                  id: "empty",
                  format: "None yet",
                  reportType: "-",
                  range: "-",
                  createdAt: null,
                },
              ]
          ).map((item) => (
            <div className="mini-row" key={item.id}>
              <div>{item.format}</div>
              <div>{item.reportType}</div>
              <div>{item.range}</div>
              <div>
                {item.createdAt ? item.createdAt.toLocaleTimeString() : "-"}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};

export default Reports;
