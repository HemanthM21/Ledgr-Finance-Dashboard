import { useState, useEffect, useReducer, useCallback } from "react";
import { AppContext } from "./context/AppContext";
import { initialTransactions } from "./data/mockData";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import Transactions from "./components/Transactions";
import Insights from "./components/Insights";
import "./App.css";

function txReducer(state, action) {
  switch (action.type) {
    case "ADD":    return [action.payload, ...state];
    case "EDIT":   return state.map(t => t.id === action.payload.id ? action.payload : t);
    case "DELETE": return state.filter(t => t.id !== action.payload);
    case "LOAD":   return action.payload;
    default:       return state;
  }
}

export default function App() {
  const [transactions, dispatch] = useReducer(txReducer, initialTransactions);
  const [role, setRole]           = useState(() => localStorage.getItem("fd_role") || "viewer");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [filters, setFilters]     = useState({ type: "all", category: "all", search: "" });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("fd_transactions");
    if (saved) try { dispatch({ type: "LOAD", payload: JSON.parse(saved) }); } catch(e) {}
  }, []);

  useEffect(() => { localStorage.setItem("fd_transactions", JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem("fd_role", role); }, [role]);

  const addTransaction    = useCallback(t  => dispatch({ type: "ADD",    payload: t }),  []);
  const editTransaction   = useCallback(t  => dispatch({ type: "EDIT",   payload: t }),  []);
  const deleteTransaction = useCallback(id => dispatch({ type: "DELETE", payload: id }), []);

  const ctx = { transactions, role, setRole, filters, setFilters, addTransaction, editTransaction, deleteTransaction, activeTab, setActiveTab };

  return (
    <AppContext.Provider value={ctx}>
      <div className="app-shell">
        {sidebarOpen && (
          <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
        )}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} open={sidebarOpen} setOpen={setSidebarOpen} />
        <div className="main-content">
          <Header setSidebarOpen={setSidebarOpen} activeTab={activeTab} />
          <div className="page-scroll">
            <div className="page-wrap">
              {activeTab === "dashboard"    && <Dashboard />}
              {activeTab === "transactions" && <Transactions />}
              {activeTab === "insights"     && <Insights />}
            </div>
          </div>
        </div>
      </div>
    </AppContext.Provider>
  );
}
