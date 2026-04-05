import { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import { CATEGORIES, CAT_ICONS } from "../data/mockData";
import TransactionModal from "./TransactionModal";

function fmt(n) { return "₹" + Math.abs(n).toLocaleString("en-IN"); }

const TYPE_COLORS = {
  income:  { color: "var(--gain)",  bg: "var(--gain-bg)" },
  expense: { color: "var(--loss)",  bg: "var(--loss-bg)" },
};

export default function Transactions() {
  const { transactions, role, filters, setFilters, deleteTransaction } = useApp();
  const [sort, setSort]         = useState({ key: "date", dir: "desc" });
  const [modalOpen, setModalOpen] = useState(false);
  const [editTx, setEditTx]     = useState(null);
  const [delConfirm, setDelConfirm] = useState(null);
  const [dateFrom, setDateFrom] = useState("");

  const filtered = useMemo(() => {
    let res = [...transactions];
    if (filters.type !== "all")     res = res.filter(t => t.type === filters.type);
    if (filters.category !== "all") res = res.filter(t => t.category === filters.category);
    if (filters.search)             res = res.filter(t =>
      t.description.toLowerCase().includes(filters.search.toLowerCase()) ||
      t.category.toLowerCase().includes(filters.search.toLowerCase())
    );
    if (dateFrom) res = res.filter(t => t.date >= dateFrom);
    res.sort((a, b) => {
      let va = a[sort.key], vb = b[sort.key];
      if (sort.key === "date") { va = new Date(va); vb = new Date(vb); }
      return sort.dir === "asc" ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });
    return res;
  }, [transactions, filters, sort, dateFrom]);

  const totals = useMemo(() => ({
    income:  filtered.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0),
    expense: filtered.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0),
  }), [filtered]);

  const toggleSort = key => setSort(s => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }));

  const SortIcon = ({ k }) => (
    <span style={{ marginLeft: 4, fontSize: 10, opacity: sort.key === k ? 1 : 0.35 }}>
      {sort.key === k ? (sort.dir === "asc" ? "▲" : "▼") : "⇅"}
    </span>
  );

  const exportCSV = () => {
    const rows = filtered.map(t => `${t.date},"${t.description}",${t.category},${t.type},${t.amount}`);
    const blob = new Blob([["Date,Description,Category,Type,Amount\n", ...rows.map(r => r + "\n")].join("")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ledgr-transactions.csv"; a.click();
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ledgr-transactions.json"; a.click();
  };

  const hasFilters = filters.type !== "all" || filters.category !== "all" || filters.search || dateFrom;

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 18 }}>

      {/* ── Page heading row ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>Transactions</h1>
            <span style={{
              padding: "2px 9px", borderRadius: 20, fontSize: 11, fontWeight: 600,
              background: "var(--brand-light)", color: "var(--brand)",
            }}>{filtered.length}</span>
          </div>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 3 }}>Manage and explore your financial activity</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button onClick={exportCSV} className="btn-secondary">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            CSV
          </button>
          <button onClick={exportJSON} className="btn-secondary">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            JSON
          </button>
          {role === "admin" && (
            <button onClick={() => { setEditTx(null); setModalOpen(true); }} className="btn-primary">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              New Transaction
            </button>
          )}
        </div>
      </div>

      {/* ── Summary mini-cards ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {[
          { label: "Filtered Income",  value: totals.income,  type: "income"  },
          { label: "Filtered Expense", value: totals.expense, type: "expense" },
        ].map(({ label, value, type }) => (
          <div key={type} className="card" style={{
            padding: "14px 18px", display: "flex", alignItems: "center", gap: 14,
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10, flexShrink: 0,
              background: TYPE_COLORS[type].bg, display: "flex", alignItems: "center", justifyContent: "center",
              color: TYPE_COLORS[type].color,
            }}>
              {type === "income"
                ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
                : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
              }
            </div>
            <div>
              <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{label}</p>
              <p className="number" style={{ fontSize: 16, fontWeight: 700, color: TYPE_COLORS[type].color, marginTop: 2 }}>
                {type === "income" ? "+" : "−"}{fmt(value)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filters ── */}
      <div className="card" style={{ padding: "14px 16px", display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        {/* Search */}
        <div style={{ flex: 1, minWidth: 180, position: "relative" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="input-field"
            style={{ paddingLeft: 32 }}
            placeholder="Search transactions…"
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          />
        </div>

        {/* Type */}
        <select
          className="input-field"
          style={{ width: "auto", minWidth: 120, cursor: "pointer" }}
          value={filters.type}
          onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
        >
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        {/* Category */}
        <select
          className="input-field"
          style={{ width: "auto", minWidth: 150, cursor: "pointer" }}
          value={filters.category}
          onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        {/* Date From */}
        <input
          type="date"
          className="input-field"
          style={{ width: "auto", cursor: "pointer" }}
          value={dateFrom}
          onChange={e => setDateFrom(e.target.value)}
          title="From date"
        />

        {/* Clear */}
        {hasFilters && (
          <button
            onClick={() => { setFilters({ type: "all", category: "all", search: "" }); setDateFrom(""); }}
            style={{
              fontSize: 12, fontWeight: 500, color: "var(--loss)",
              background: "var(--loss-bg)", border: "1px solid rgba(235,91,60,0.2)",
              borderRadius: "var(--radius-sm)", padding: "8px 12px", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit",
            }}
          >
            ✕ Clear
          </button>
        )}
      </div>

      {/* ── Table ── */}
      {filtered.length === 0 ? (
        <div className="card" style={{ padding: "48px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center" }}>
          <div style={{
            width: 56, height: 56, borderRadius: "var(--radius-md)",
            background: "var(--bg-input)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24,
          }}>📭</div>
          <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>No transactions found</p>
          <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Try adjusting your filters</p>
          <button onClick={() => setFilters({ type: "all", category: "all", search: "" })} className="btn-primary" style={{ marginTop: 4 }}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="card" style={{ overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  {[["date","Date"],["description","Description"],["category","Category"],["type","Type"],["amount","Amount"]].map(([k,l]) => (
                    <th key={k} onClick={() => toggleSort(k)}>
                      {l}<SortIcon k={k} />
                    </th>
                  ))}
                  {role === "admin" && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => {
                  const isInc = t.type === "income";
                  return (
                    <tr key={t.id}>
                      <td style={{ color: "var(--text-muted)", fontSize: 12 }}>
                        {new Date(t.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" })}
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                          <span style={{ fontSize: 16, flexShrink: 0 }}>{CAT_ICONS[t.category] || "📦"}</span>
                          <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.description}</span>
                        </div>
                      </td>
                      <td>
                        <span className="cat-pill">{t.category}</span>
                      </td>
                      <td>
                        <span className={`badge badge-${isInc ? "gain" : "loss"}`}>
                          {isInc ? "↑" : "↓"} {t.type}
                        </span>
                      </td>
                      <td>
                        <span className="number" style={{ fontSize: 13, fontWeight: 700, color: isInc ? "var(--gain)" : "var(--loss)" }}>
                          {isInc ? "+" : "−"}₹{t.amount.toLocaleString("en-IN")}
                        </span>
                      </td>
                      {role === "admin" && (
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              onClick={() => { setEditTx(t); setModalOpen(true); }}
                              style={{
                                padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                                background: "var(--brand-light)", color: "var(--brand)",
                                border: "none", cursor: "pointer", fontFamily: "inherit",
                              }}
                            >Edit</button>
                            <button
                              onClick={() => setDelConfirm(t.id)}
                              style={{
                                padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                                background: "var(--loss-bg)", color: "var(--loss)",
                                border: "none", cursor: "pointer", fontFamily: "inherit",
                              }}
                            >Delete</button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Delete confirm ── */}
      {delConfirm && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, background: "rgba(0,0,0,0.4)" }}>
          <div className="modal-enter card" style={{ width: "100%", maxWidth: 360, padding: 28, textAlign: "center" }}>
            <div style={{
              width: 48, height: 48, borderRadius: "var(--radius-md)", margin: "0 auto 16px",
              background: "var(--loss-bg)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
            }}>🗑</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 6 }}>Delete Transaction?</h3>
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 22 }}>This action cannot be undone.</p>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setDelConfirm(null)} className="btn-secondary" style={{ flex: 1, justifyContent: "center" }}>Cancel</button>
              <button onClick={() => { deleteTransaction(delConfirm); setDelConfirm(null); }}
                style={{
                  flex: 1, padding: "9px", borderRadius: "var(--radius-sm)", fontSize: 13, fontWeight: 600,
                  background: "var(--loss-bg)", color: "var(--loss)",
                  border: "1px solid rgba(235,91,60,0.3)", cursor: "pointer", fontFamily: "inherit",
                }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && <TransactionModal tx={editTx} onClose={() => setModalOpen(false)} />}
    </div>
  );
}
