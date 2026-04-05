import { useApp } from "../context/AppContext";

const NAV = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    id: "transactions",
    label: "Transactions",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
  },
  {
    id: "insights",
    label: "Insights",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
];

export default function Sidebar({ activeTab, setActiveTab, open, setOpen }) {
  const { role, setRole } = useApp();

  return (
    <aside className={`sidebar${open ? " open" : ""}`}>
      {/* Logo */}
      <div style={{ padding: "20px 20px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          {/* Icon box — gradient bg */}
          <div style={{
            width: 38, height: 38, borderRadius: 11,
            background: "linear-gradient(135deg, #04B488 0%, #03C997 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, boxShadow: "0 4px 14px rgba(4,180,136,0.35)",
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          </div>

          {/* Wordmark */}
          <div>
            <p style={{
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: "-0.06em",
              lineHeight: 1,
              background: "linear-gradient(120deg, #04B488 0%, #03C997 45%, #6ee7b7 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              filter: "drop-shadow(0 0 8px rgba(4,180,136,0.4))",
            }}>Ledgr</p>
            <p style={{
              fontSize: 10, color: "var(--text-muted)",
              marginTop: 2, letterSpacing: "0.06em",
              textTransform: "uppercase", fontWeight: 500,
            }}>Finance Dashboard</p>
          </div>
        </div>

        {/* Live pill */}
        <div style={{
          display: "flex", alignItems: "center", gap: 7,
          background: "rgba(4,180,136,0.08)", border: "1px solid rgba(4,180,136,0.2)",
          borderRadius: 8, padding: "7px 10px", marginBottom: 24,
        }}>
          <span className="pulse-dot" style={{
            width: 7, height: 7, borderRadius: "50%",
            background: "var(--brand)", display: "block", flexShrink: 0,
          }} />
          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--brand)" }}>Live — Apr 2025</span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: "0 10px", flex: 1 }}>
        <p style={{
          fontSize: 10, fontWeight: 700, color: "var(--text-muted)",
          letterSpacing: "0.1em", textTransform: "uppercase",
          padding: "0 6px", marginBottom: 8,
        }}>Menu</p>
        {NAV.map(item => (
          <button
            key={item.id}
            onClick={() => { setActiveTab(item.id); setOpen(false); }}
            className={`nav-item${activeTab === item.id ? " active" : ""}`}
          >
            <span className="nav-icon" style={{ flexShrink: 0 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* User section */}
      <div style={{ padding: "14px 10px 16px", borderTop: "1px solid var(--border)" }}>
        <p style={{
          fontSize: 10, fontWeight: 700, color: "var(--text-muted)",
          letterSpacing: "0.08em", textTransform: "uppercase",
          padding: "0 6px", marginBottom: 8,
        }}>Role</p>
        <select
          value={role}
          onChange={e => setRole(e.target.value)}
          className="input-field"
          style={{ marginBottom: 10, cursor: "pointer", fontSize: 12 }}
        >
          <option value="viewer">Viewer — Read Only</option>
          <option value="admin">Admin — Full Access</option>
        </select>
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "8px 10px", borderRadius: "var(--radius-sm)",
          background: "var(--bg-hover)",
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 11, fontWeight: 700, color: "#fff", flexShrink: 0,
          }}>AK</div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", lineHeight: 1.3 }}>Arjun Kumar</p>
            <p style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.3 }}>
              {role === "admin" ? "Administrator" : "Viewer"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
