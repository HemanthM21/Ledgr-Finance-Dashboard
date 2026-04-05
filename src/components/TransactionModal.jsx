import { useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "../context/AppContext";
import { CATEGORIES } from "../data/mockData";

export default function TransactionModal({ tx, onClose }) {
  const { addTransaction, editTransaction } = useApp();
  const isEdit = !!tx;

  const [form, setForm] = useState({
    date: tx?.date || new Date().toISOString().split("T")[0],
    description: tx?.description || "",
    amount: tx?.amount || "",
    type: tx?.type || "expense",
    category: tx?.category || CATEGORIES[0],
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.description.trim()) e.description = "Description is required";
    if (!form.amount || isNaN(form.amount) || +form.amount <= 0) e.amount = "Enter a valid amount";
    if (!form.date) e.date = "Date is required";
    return e;
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const payload = { ...form, amount: +form.amount, id: tx?.id || "t" + Date.now() };
    isEdit ? editTransaction(payload) : addTransaction(payload);
    onClose();
  };

  const modal = (
    <>
      {/* ── Overlay ── */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, zIndex: 9998,
          background: "rgba(15, 17, 22, 0.55)",
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)",
        }}
      />

      {/* ── Centered Modal ── */}
      <div
        style={{
          position: "fixed", inset: 0, zIndex: 9999,
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: 16, pointerEvents: "none",
        }}
      >
        <div
          className="modal-enter"
          onClick={e => e.stopPropagation()}
          style={{
            width: "100%", maxWidth: 460,
            background: "#111114",
            borderRadius: 16,
            border: "1px solid #222228",
            boxShadow: "0 20px 60px rgba(0,0,0,0.70), 0 8px 24px rgba(0,0,0,0.50)",
            overflow: "hidden",
            pointerEvents: "all",
          }}
        >
          {/* ── Header ── */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "20px 24px 18px",
            borderBottom: "1px solid #222228",
          }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: "#F0F0F5", lineHeight: 1.3 }}>
                {isEdit ? "Edit Transaction" : "New Transaction"}
              </h2>
              <p style={{ fontSize: 12, color: "#55555F", marginTop: 3 }}>
                {isEdit ? "Update the details below" : "Fill in the details below"}
              </p>
            </div>
            <button
              onClick={onClose}
              style={{
                width: 32, height: 32, borderRadius: 8,
                border: "1px solid #222228",
                background: "#1A1A1F",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#55555F", cursor: "pointer", fontSize: 15,
                fontFamily: "inherit", transition: "all 0.15s",
                flexShrink: 0,
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = "#2E2E38";
                e.currentTarget.style.color = "#F0F0F5";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "#1A1A1F";
                e.currentTarget.style.color = "#55555F";
              }}
            >✕</button>
          </div>

          {/* ── Body ── */}
          <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 18 }}>

            {/* Type Toggle */}
            <div style={{
              display: "grid", gridTemplateColumns: "1fr 1fr",
              borderRadius: 10, overflow: "hidden",
              border: "1px solid #222228",
              background: "#1A1A1F",
            }}>
              {[
                { key: "expense", label: "↓ Expense", activeBg: "rgba(240,97,74,0.12)", activeColor: "#F0614A" },
                { key: "income",  label: "↑ Income",  activeBg: "rgba(4,180,136,0.12)", activeColor: "#04B488" },
              ].map(({ key, label, activeBg, activeColor }) => (
                <button
                  key={key}
                  onClick={() => set("type", key)}
                  style={{
                    padding: "11px 0",
                    fontSize: 13, fontWeight: 600,
                    border: "none", cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "all 0.2s ease",
                    background: form.type === key ? activeBg : "transparent",
                    color: form.type === key ? activeColor : "#55555F",
                    borderBottom: form.type === key ? `2px solid ${activeColor}` : "2px solid transparent",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Description */}
            <div>
              <label style={{
                display: "block", fontSize: 11, fontWeight: 600,
                color: "#8A8A9A", textTransform: "uppercase",
                letterSpacing: "0.07em", marginBottom: 7,
              }}>Description</label>
              <input
                className="input-field"
                value={form.description}
                onChange={e => set("description", e.target.value)}
                placeholder="e.g. Grocery Shopping"
              />
              {errors.description && (
                <p style={{ fontSize: 11, color: "#F0614A", marginTop: 5 }}>{errors.description}</p>
              )}
            </div>

            {/* Amount + Date */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label style={{
                  display: "block", fontSize: 11, fontWeight: 600,
                  color: "#8A8A9A", textTransform: "uppercase",
                  letterSpacing: "0.07em", marginBottom: 7,
                }}>Amount (₹)</label>
                <input
                  type="number"
                  className="input-field"
                  value={form.amount}
                  onChange={e => set("amount", e.target.value)}
                  placeholder="0"
                  min="0"
                />
                {errors.amount && (
                  <p style={{ fontSize: 11, color: "#F0614A", marginTop: 5 }}>{errors.amount}</p>
                )}
              </div>
              <div>
                <label style={{
                  display: "block", fontSize: 11, fontWeight: 600,
                  color: "#8A8A9A", textTransform: "uppercase",
                  letterSpacing: "0.07em", marginBottom: 7,
                }}>Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={form.date}
                  onChange={e => set("date", e.target.value)}
                />
                {errors.date && (
                  <p style={{ fontSize: 11, color: "#F0614A", marginTop: 5 }}>{errors.date}</p>
                )}
              </div>
            </div>

            {/* Category */}
            <div>
              <label style={{
                display: "block", fontSize: 11, fontWeight: 600,
                color: "#8A8A9A", textTransform: "uppercase",
                letterSpacing: "0.07em", marginBottom: 7,
              }}>Category</label>
              <select
                className="input-field"
                value={form.category}
                onChange={e => set("category", e.target.value)}
                style={{ cursor: "pointer" }}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* ── Footer ── */}
          <div style={{
            display: "flex", gap: 10, padding: "16px 24px 20px",
            borderTop: "1px solid #222228",
          }}>
            <button
              onClick={onClose}
              style={{
                flex: 1, padding: "10px 0",
                fontSize: 13, fontWeight: 600,
                border: "1px solid #222228",
                borderRadius: 8,
                background: "#1A1A1F",
                color: "#8A8A9A",
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "all 0.18s",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "#2E2E38"; e.currentTarget.style.color = "#F0F0F5"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#1A1A1F"; e.currentTarget.style.color = "#8A8A9A"; }}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              style={{
                flex: 1, padding: "10px 0",
                fontSize: 13, fontWeight: 600,
                border: "none",
                borderRadius: 8,
                background: "#04B488",
                color: "#fff",
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "all 0.18s",
                boxShadow: "0 2px 8px rgba(4,180,136,0.25)",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = "#039970";
                e.currentTarget.style.boxShadow = "0 4px 14px rgba(4,180,136,0.35)";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "#04B488";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(4,180,136,0.25)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {isEdit ? "Save Changes" : "Add Transaction"}
            </button>
          </div>
        </div>
      </div>
    </>
  );

  // Portal renders modal at document.body — completely outside the scroll container
  return createPortal(modal, document.body);
}
