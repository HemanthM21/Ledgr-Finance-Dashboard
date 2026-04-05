import { useMemo } from "react";
import { useApp } from "../context/AppContext";
import { MONTH_LABELS, CAT_ICONS } from "../data/mockData";

function fmt(n) { return "₹" + Math.abs(n).toLocaleString("en-IN"); }
function fmtShort(n) {
  if (n >= 100000) return "₹" + (n / 100000).toFixed(1) + "L";
  if (n >= 1000)   return "₹" + (n / 1000).toFixed(0) + "k";
  return "₹" + n;
}

const CAT_COLORS = ["#04B488","#6366f1","#f59e0b","#EB5B3C","#8b5cf6","#14b8a6","#ec4899","#0ea5e9"];

export default function Insights() {
  const { transactions } = useApp();

  const data = useMemo(() => {
    const expenses = transactions.filter(t => t.type === "expense");
    const income   = transactions.filter(t => t.type === "income");
    const totalInc = income.reduce((a, t) => a + t.amount, 0);
    const totalExp = expenses.reduce((a, t) => a + t.amount, 0);

    const catMap = {};
    expenses.forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amount; });
    const cats = Object.entries(catMap).sort((a, b) => b[1] - a[1]);

    const monthMap = {};
    transactions.forEach(t => {
      const m = new Date(t.date).getMonth();
      if (!monthMap[m]) monthMap[m] = { label: MONTH_LABELS[m], income: 0, expense: 0 };
      monthMap[m][t.type] += t.amount;
    });
    const months = Object.values(monthMap).map(m => ({ ...m, net: m.income - m.expense }));
    const sorted = [...months].sort((a, b) => b.net - a.net);

    return {
      cats, totalExp, totalInc,
      months,
      topCat:    cats[0],
      bestMonth:  sorted[0],
      worstMonth: sorted[sorted.length - 1],
      savingsRate: totalInc > 0 ? Math.round(((totalInc - totalExp) / totalInc) * 100) : 0,
      avgTxValue:  expenses.length > 0 ? Math.round(totalExp / expenses.length) : 0,
      txCount:     transactions.length,
    };
  }, [transactions]);

  const maxCat   = data.cats[0]?.[1] || 1;
  const maxMonth = Math.max(...data.months.map(m => Math.max(m.income, m.expense)), 1);

  const kpiCards = [
    {
      label: "Top Spend Category",
      value: data.topCat?.[0] || "—",
      sub:   data.topCat ? fmt(data.topCat[1]) + " spent" : "No data",
      icon:  "🏆", color: "#f59e0b", bg: "rgba(245,158,11,0.08)",
    },
    {
      label: "Best Month",
      value: data.bestMonth?.label || "—",
      sub:   data.bestMonth ? "Net " + fmtShort(data.bestMonth.net) : "—",
      icon:  "📈", color: "#04B488", bg: "var(--gain-bg)",
    },
    {
      label: "Tightest Month",
      value: data.worstMonth?.label || "—",
      sub:   data.worstMonth ? "Net " + fmtShort(data.worstMonth.net) : "—",
      icon:  "📉", color: "#EB5B3C", bg: "var(--loss-bg)",
    },
    {
      label: "Savings Rate",
      value: data.savingsRate + "%",
      sub:   data.savingsRate >= 20 ? "✓ Above 20% target" : "Below 20% target",
      icon:  "💰", color: "#6366f1", bg: "rgba(99,102,241,0.08)",
    },
    {
      label: "Avg Transaction",
      value: fmtShort(data.avgTxValue),
      sub:   "Per expense",
      icon:  "📊", color: "#8b5cf6", bg: "rgba(139,92,246,0.08)",
    },
    {
      label: "Total Tracked",
      value: String(data.txCount),
      sub:   "Transactions",
      icon:  "📋", color: "#14b8a6", bg: "rgba(20,184,166,0.08)",
    },
  ];

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── Page title ── */}
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>Financial Insights</h1>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>Smart analysis of your spending patterns</p>
      </div>

      {/* ── KPI Grid ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14 }}>
        {kpiCards.map(k => (
          <div key={k.label} className="metric-card" style={{ cursor: "default" }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: k.bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14, fontSize: 18 }}>
              {k.icon}
            </div>
            <p style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 500, marginBottom: 4, letterSpacing: "0.01em" }}>{k.label}</p>
            <p style={{ fontSize: 18, fontWeight: 700, color: k.color, letterSpacing: "-0.02em", marginBottom: 2 }}>{k.value}</p>
            <p style={{ fontSize: 11, color: "var(--text-muted)" }}>{k.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Spending by Category ── */}
      <div className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>Spending by Category</h2>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 20 }}>Breakdown of all expenses</p>
        {data.cats.length === 0 ? (
          <p style={{ fontSize: 13, color: "var(--text-muted)" }}>No expense data available.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {data.cats.map(([cat, val], i) => {
              const pct   = Math.round((val / maxCat) * 100);
              const share = Math.round((val / data.totalExp) * 100);
              const color = CAT_COLORS[i % CAT_COLORS.length];
              return (
                <div key={cat}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 16 }}>{CAT_ICONS[cat] || "📦"}</span>
                      <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>{cat}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <span style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 500 }}>{share}%</span>
                      <span className="number" style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", minWidth: 70, textAlign: "right" }}>{fmt(val)}</span>
                    </div>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Monthly Comparison ── */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>Monthly Comparison</h2>
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>Income vs Expense per month</p>
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 2 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}>
              <span className="legend-dot" style={{ background: "#04B488" }} /> Income
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}>
              <span className="legend-dot" style={{ background: "#EB5B3C" }} /> Expense
            </span>
          </div>
        </div>

        {data.months.length === 0 ? (
          <p style={{ fontSize: 13, color: "var(--text-muted)" }}>No data available.</p>
        ) : (
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 180 }}>
            {data.months.map(m => (
              <div key={m.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%", gap: 4 }}>
                <div style={{ width: "100%", display: "flex", gap: 3, alignItems: "flex-end", flex: 1 }}>
                  <div title={fmt(m.income)} style={{
                    flex: 1, borderRadius: "4px 4px 0 0", background: "#04B488", minHeight: 6, transition: "height 0.7s ease",
                    height: `${Math.round((m.income / maxMonth) * 100)}%`,
                  }} />
                  <div title={fmt(m.expense)} style={{
                    flex: 1, borderRadius: "4px 4px 0 0", background: "#EB5B3C", minHeight: 6, transition: "height 0.7s ease",
                    height: `${Math.round((m.expense / maxMonth) * 100)}%`,
                  }} />
                </div>
                <p style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 500 }}>{m.label}</p>
                <p style={{ fontSize: 10, fontWeight: 700, color: m.net >= 0 ? "var(--gain)" : "var(--loss)" }}>
                  {m.net >= 0 ? "+" : "−"}{fmtShort(Math.abs(m.net))}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Smart Insight callout ── */}
      <div style={{
        borderRadius: "var(--radius-lg)", padding: "18px 20px",
        background: "var(--brand-light)", border: "1px solid rgba(4,180,136,0.2)",
        display: "flex", gap: 14, alignItems: "flex-start",
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, background: "rgba(4,180,136,0.15)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0,
        }}>💡</div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 600, color: "var(--brand)", marginBottom: 5 }}>Smart Observation</p>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>
            {data.savingsRate >= 30
              ? `Excellent! You're saving ${data.savingsRate}% of your income — well above the recommended 20%. Keep it up!`
              : data.savingsRate >= 20
              ? `Good job! You're saving ${data.savingsRate}% of your income, meeting the recommended 20% target.`
              : `You're currently saving ${data.savingsRate}% of income. Consider cutting back on ${data.topCat?.[0] || "top expenses"} to reach the 20% savings goal.`}
          </p>
        </div>
      </div>

    </div>
  );
}
