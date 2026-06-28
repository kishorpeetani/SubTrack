import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export const downloadCsvReport = (subscriptions) => {
  const headers = ["Service", "Price", "Renewal Date", "Status", "Category"];
  const rows = subscriptions.map((sub) => [
    sub.name,
    formatCurrency(sub.price),
    sub.nextBillingDate ? new Date(sub.nextBillingDate).toLocaleDateString() : "-",
    sub.status,
    sub.category || "-",
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", "subtrack-report.csv");
  link.click();
  URL.revokeObjectURL(url);
};

export const downloadPdfReport = (subscriptions, summary) => {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  doc.setFontSize(20);
  doc.text("SubTrack Subscription Report", 40, 50);

  doc.setFontSize(11);
  doc.setTextColor("#4b5563");
  doc.text(`Total subscriptions: ${subscriptions.length}`, 40, 80);
  doc.text(`Total monthly spend: ${formatCurrency(summary.monthlySpend)}`, 40, 98);
  doc.text(`Total yearly spend: ${formatCurrency(summary.yearlySpend)}`, 40, 116);

  const rows = subscriptions.map((sub) => [
    sub.name,
    formatCurrency(sub.price),
    sub.nextBillingDate ? new Date(sub.nextBillingDate).toLocaleDateString() : "-",
    sub.status,
  ]);

  autoTable(doc, {
    head: [["Service", "Price", "Renewal Date", "Status"]],
    body: rows,
    startY: 140,
    styles: { fontSize: 10, cellPadding: 6 },
    headStyles: { fillColor: "#6366F1", textColor: "#ffffff" },
    alternateRowStyles: { fillColor: "#f3f4f6" },
  });

  doc.save("subtrack-report.pdf");
};
