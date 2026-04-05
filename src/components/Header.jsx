import { useApp } from "../context/AppContext";

const PAGE_TITLES = {
  dashboard:    { title: "Dashboard",    sub: "Your financial overview" },
  transactions: { title: "Transactions", sub: "Track every rupee" },
  insights:     { title: "Insights",     sub: "Smart financial analysis" },
};

export default function Header({ setSidebarOpen, activeTab }) {
  const { role } = useApp();
  const { title, sub } = PAGE_TITLES[activeTab] || PAGE_TITLES.dashboard;
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" });

  return (
    <header className="app-header">
      {/* Hamburger — mobile only */}
      <button
        onClick={() => setSidebarOpen(true)}
        style={{
          display: "none", flexDirection: "column", gap: 4, padding: 6,
          background: "transparent", border: "none", cursor: "pointer",
          borderRadius: 6,
        }}
        className="hamburger-btn"
        aria-label="Open menu"
      >
        <span style={{ display: "block", width: 18, height: 2, background: "var(--text-secondary)", borderRadius: 2 }} />
        <span style={{ display: "block", width: 18, height: 2, background: "var(--text-secondary)", borderRadius: 2 }} />
        <span style={{ display: "block", width: 18, height: 2, background: "var(--text-secondary)", borderRadius: 2 }} />
      </button>

      {/* Page Title */}
      <div style={{ flex: 1 }}>
        <h1 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em", lineHeight: 1.2 }}>{title}</h1>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 1 }}>{sub}</p>
      </div>

      {/* Right side */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {/* Date chip */}
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "5px 12px", borderRadius: "var(--radius-sm)",
          background: "var(--bg-input)", border: "1px solid var(--border)",
          fontSize: 12, color: "var(--text-secondary)",
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--text-muted)" }}>
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          {dateStr}
        </div>

        {/* Role badge */}
        <div style={{
          display: "flex", alignItems: "center", gap: 5,
          padding: "5px 10px", borderRadius: 20,
          background: role === "admin" ? "rgba(4,180,136,0.08)" : "var(--bg-input)",
          border: `1px solid ${role === "admin" ? "rgba(4,180,136,0.25)" : "var(--border)"}`,
          fontSize: 11, fontWeight: 600,
          color: role === "admin" ? "var(--brand)" : "var(--text-secondary)",
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: "50%",
            background: role === "admin" ? "var(--brand)" : "var(--text-muted)",
            display: "block", flexShrink: 0,
          }} className={role === "admin" ? "pulse-dot" : ""} />
          {role === "admin" ? "Admin" : "Viewer"}
        </div>

        {/* Notification */}
        <button style={{
          position: "relative", width: 34, height: 34, borderRadius: "var(--radius-sm)",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "transparent", border: "1px solid var(--border)",
          cursor: "pointer", color: "var(--text-secondary)", transition: "all 0.18s",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-hover)"; e.currentTarget.style.color = "var(--text-primary)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--text-secondary)"; }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <span style={{
            position: "absolute", top: 6, right: 6,
            width: 6, height: 6, borderRadius: "50%",
            background: "var(--loss)", border: "2px solid var(--bg-card)",
          }} />
        </button>
      </div>
    </header>
  );
}
