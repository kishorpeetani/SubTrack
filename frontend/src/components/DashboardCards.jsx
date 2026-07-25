import Icon from "./Icon.jsx";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const DashboardCards = ({ summary = {}, loading = false }) => {
  const cards = [
    {
      label: "Active subscriptions",
      value: summary.activeCount ?? 0,
      hint: "Currently billing",
      icon: "credit",
      tone: "indigo",
    },
    {
      label: "Monthly spend",
      value: formatCurrency(summary.monthlySpend),
      hint: "Normalized estimate",
      icon: "wallet",
      tone: "emerald",
    },
    {
      label: "Yearly spend",
      value: formatCurrency(summary.yearlySpend),
      hint: "Projected total",
      icon: "chart",
      tone: "sky",
    },
    {
      label: "Renewing soon",
      value: summary.upcomingRenewalsCount ?? 0,
      hint: "Due in 7 days",
      icon: "calendar",
      tone: "amber",
    },
  ];

  return (
    <section className="cards-grid">
      {cards.map((card) => (
        <div key={card.label} className={`card glass stat-card accent-${card.tone}${loading ? " loading" : ""}`}>
          {loading ? (
            <div className="skeleton-rect" />
          ) : (
            <>
              <div className="stat-card-top">
                <span className="metric-icon">
                  <Icon name={card.icon} size={20} />
                </span>
                <div className="muted">{card.label}</div>
              </div>
              <p className="stat">{card.value}</p>
              <p className="muted">{card.hint}</p>
            </>
          )}
        </div>
      ))}
    </section>
  );
};

export default DashboardCards;
