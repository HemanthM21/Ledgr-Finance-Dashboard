import { useMemo, useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { useCountUp } from "../hooks/useCountUp";
import { MONTH_LABELS } from "../data/mockData";
import TransactionModal from "./TransactionModal";

function fmt(n) { return "₹" + Math.abs(n).toLocaleString("en-IN"); }
function fmtShort(n) {
  if (n >= 100000) return "₹" + (n / 100000).toFixed(1) + "L";
  if (n >= 1000)   return "₹" + (n / 1000).toFixed(0) + "k";
  return "₹" + n;
}

const CAT_COLORS = ["#04B488","#6366f1","#f59e0b","#EB5B3C","#8b5cf6","#14b8a6"];

// ─── Metric Card ────────────────────────────────────────────────────────────────
function MetricCard({ label, value, sub, isCurrency, isPercent, type, delay }) {
  const animated = useCountUp(value, 900);

  const colorMap = {
    balance: { accent: "#6366f1", bg: "rgba(99,102,241,0.08)", icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
      </svg>
    )},
    income: { accent: "#04B488", bg: "rgba(4,180,136,0.08)", icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
      </svg>
    )},
    expense: { accent: "#EB5B3C", bg: "rgba(235,91,60,0.08)", icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>
      </svg>
    )},
    savings: { accent: "#f59e0b", bg: "rgba(245,158,11,0.08)", icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
      </svg>
    )},
  };

  const { accent, bg, icon } = colorMap[type] || colorMap.balance;

  const displayValue = isPercent
    ? `${animated}%`
    : isCurrency
    ? fmt(animated)
    : animated;

  return (
    <div className="metric-card count-anim" style={{ animationDelay: `${delay}ms`, animationFillMode: "both", opacity: 0 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <p style={{ fontSize: 12, fontWeight: 500, color: "var(--text-muted)", letterSpacing: "0.01em" }}>{label}</p>
        <div style={{
          width: 36, height: 36, borderRadius: 10, background: bg,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: accent, flexShrink: 0,
        }}>{icon}</div>
      </div>
      <p className="number" style={{
        fontSize: 24, fontWeight: 700, color: "var(--text-primary)",
        letterSpacing: "-0.04em", lineHeight: 1.1, marginBottom: 6,
      }}>{displayValue}</p>
      <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{sub}</p>
      {/* Bottom accent bar */}
      <div style={{ marginTop: 16, height: 3, borderRadius: 10, background: bg }}>
        <div style={{ height: "100%", width: "60%", borderRadius: 10, background: accent }} />
      </div>
    </div>
  );
}

// ─── Recent Transaction Row ──────────────────────────────────────────────────────
function TxRow({ t }) {
  const isIncome = t.type === "income";
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "11px 0", borderBottom: "1px solid var(--border)",
      transition: "background 0.15s", cursor: "default",
    }}
      onMouseEnter={e => e.currentTarget.style.background = "var(--bg-hover)"}
      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 10, flexShrink: 0,
        background: isIncome ? "var(--gain-bg)" : "var(--loss-bg)",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: isIncome ? "var(--gain)" : "var(--loss)",
      }}>
        {isIncome
          ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
          : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
        }
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.description}</p>
        <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
          {t.category} · {new Date(t.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
        </p>
      </div>
      <span className="number" style={{
        fontSize: 13, fontWeight: 700,
        color: isIncome ? "var(--gain)" : "var(--loss)", flexShrink: 0,
      }}>
        {isIncome ? "+" : "−"}₹{t.amount.toLocaleString("en-IN")}
      </span>
    </div>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { transactions, role, setActiveTab } = useApp();
  const [modalOpen, setModalOpen] = useState(false);

  const { income, expense, balance, savingsRate } = useMemo(() => {
    const inc = transactions.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
    const exp = transactions.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
    return { income: inc, expense: exp, balance: inc - exp, savingsRate: inc > 0 ? Math.round(((inc - exp) / inc) * 100) : 0 };
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const map = {};
    transactions.forEach(t => {
      const m = new Date(t.date).getMonth();
      if (!map[m]) map[m] = { label: MONTH_LABELS[m], income: 0, expense: 0 };
      map[m][t.type] += t.amount;
    });
    return Object.values(map);
  }, [transactions]);

  const categoryData = useMemo(() => {
    const map = {};
    transactions.filter(t => t.type === "expense").forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [transactions]);

  const barRef   = useRef(null);
  const doughRef = useRef(null);
  const barChart  = useRef(null);
  const doughChart = useRef(null);

  useEffect(() => {
    if (!window.Chart) return;

    if (barChart.current) barChart.current.destroy();
    barChart.current = new window.Chart(barRef.current, {
      type: "bar",
      data: {
        labels: monthlyData.map(d => d.label),
        datasets: [
          {
            label: "Income", data: monthlyData.map(d => d.income),
            backgroundColor: "#04B488", borderRadius: 6, borderSkipped: false, barPercentage: 0.5,
          },
          {
            label: "Expense", data: monthlyData.map(d => d.expense),
            backgroundColor: "#EB5B3C", borderRadius: 6, borderSkipped: false, barPercentage: 0.5,
          },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: {
          backgroundColor: "#1A1A1F", titleColor: "#F0F0F5", bodyColor: "#8A8A9A",
          borderColor: "#222228", borderWidth: 1,
          padding: 10, cornerRadius: 8,
          callbacks: { label: ctx => ` ${ctx.dataset.label}: ${fmtShort(ctx.raw)}` },
        }},
        scales: {
          x: {
            grid: { display: false }, border: { display: false },
            ticks: { color: "#55555F", font: { family: "Inter", size: 11, weight: "500" } },
          },
          y: {
            grid: { color: "#222228", drawBorder: false }, border: { display: false, dash: [4, 4] },
            ticks: {
              color: "#55555F", font: { family: "Inter", size: 11 },
              callback: v => fmtShort(v),
            },
          },
        },
      },
    });

    if (doughChart.current) doughChart.current.destroy();
    doughChart.current = new window.Chart(doughRef.current, {
      type: "doughnut",
      data: {
        labels: categoryData.map(d => d[0]),
        datasets: [{ data: categoryData.map(d => d[1]), backgroundColor: CAT_COLORS, borderWidth: 3, borderColor: "#111114", hoverOffset: 6 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: "74%",
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#1A1A1F", titleColor: "#F0F0F5", bodyColor: "#8A8A9A",
            borderColor: "#222228", borderWidth: 1, padding: 10, cornerRadius: 8,
            callbacks: { label: ctx => ` ${ctx.label}: ${fmtShort(ctx.raw)}` },
          },
        },
      },
    });

    return () => { barChart.current?.destroy(); doughChart.current?.destroy(); };
  }, [monthlyData, categoryData]);

  const totalExp = categoryData.reduce((a, c) => a + c[1], 0);
  const recentTx = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── Metric Cards ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
        <MetricCard label="Total Balance" value={balance} sub="Net position" isCurrency type="balance" delay={0} />
        <MetricCard label="Total Income"  value={income}  sub="All sources"  isCurrency type="income"  delay={60} />
        <MetricCard label="Total Expense" value={expense} sub="All spending" isCurrency type="expense" delay={120} />
        <MetricCard label="Savings Rate"  value={savingsRate} sub="% of monthly income" isPercent type="savings" delay={180} />
      </div>

      {/* ── Charts Row ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 16 }}>

        {/* Bar Chart */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>Monthly Overview</h2>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>Income vs Expenses</p>
            </div>
            <div style={{ display: "flex", gap: 16, marginTop: 4 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}>
                <span className="legend-dot" style={{ background: "#04B488" }} /> Income
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}>
                <span className="legend-dot" style={{ background: "#EB5B3C" }} /> Expense
              </span>
            </div>
          </div>
          <div style={{ position: "relative", height: 220 }}>
            <canvas ref={barRef} />
          </div>
        </div>

        {/* Donut Chart */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>Spending Breakdown</h2>
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>By category</p>
          </div>
          <div style={{ position: "relative", height: 160 }}>
            <canvas ref={doughRef} />
          </div>
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            {categoryData.slice(0, 4).map(([cat, val], i) => (
              <div key={cat} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className="legend-dot" style={{ background: CAT_COLORS[i] }} />
                <span style={{ flex: 1, fontSize: 12, color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cat}</span>
                <span className="number" style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", flexShrink: 0 }}>
                  {Math.round((val / totalExp) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Recent Transactions ── */}
      <div className="card" style={{ padding: "20px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <div>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>Recent Transactions</h2>
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>Latest activity</p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {role === "admin" && (
              <button
                onClick={() => setModalOpen(true)}
                className="btn-primary"
                style={{ fontSize: 11, padding: "5px 10px" }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Add
              </button>
            )}
            <button
              onClick={() => setActiveTab("transactions")}
              style={{
                fontSize: 12, fontWeight: 500, color: "var(--brand)",
                background: "transparent", border: "none", cursor: "pointer", padding: "4px 0",
              }}
            >View all →</button>
          </div>
        </div>
        <div>
          {recentTx.map(t => <TxRow key={t.id} t={t} />)}
        </div>
      </div>

      {modalOpen && <TransactionModal tx={null} onClose={() => setModalOpen(false)} />}

    </div>
  );
}
