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
    },
    {
      label: "Monthly spend",
      value: formatCurrency(summary.monthlySpend),
      hint: "Normalized estimate",
    },
    {
      label: "Yearly spend",
      value: formatCurrency(summary.yearlySpend),
      hint: "Projected total",
    },
    {
      label: "Renewing soon",
      value: summary.upcomingRenewalsCount ?? 0,
      hint: "Due in 7 days",
    },
  ];

  return (
    <section className="cards-grid">
      {cards.map((card) => (
        <div key={card.label} className={`card glass stat-card${loading ? " loading" : ""}`}>
          {loading ? (
            <div className="skeleton-rect" />
          ) : (
            <>
              <div className="muted">{card.label}</div>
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
