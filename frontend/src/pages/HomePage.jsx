import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { 
  UtensilsCrossed, 
  Car, 
  Film, 
  ShoppingBag, 
  Phone, 
  Package, 
  HeartPulse, 
  BookOpen, 
  Plane, 
  ShoppingCart, 
  Zap, 
  CreditCard,
  Wallet,
  Plus,
  LogOut,
  X,
  Edit2,
  Trash2
} from "lucide-react";
import "../App.css";

// Hardcoded category definitions with icons (subdued palette)
const DEFAULT_CATEGORIES = [
  { id: "1", name: "Food", icon: UtensilsCrossed, color: "#6b7280" },
  { id: "2", name: "Transport", icon: Car, color: "#9ca3af" },
  { id: "3", name: "Entertainment", icon: Film, color: "#4b5563" },
  { id: "4", name: "Shopping", icon: ShoppingBag, color: "#6b7280" },
  { id: "5", name: "Bills", icon: Phone, color: "#4b5563" },
  { id: "6", name: "Other", icon: Package, color: "#9ca3af" },
  { id: "7", name: "Healthcare", icon: HeartPulse, color: "#6b7280" },
  { id: "8", name: "Education", icon: BookOpen, color: "#4b5563" },
  { id: "9", name: "Travel", icon: Plane, color: "#9ca3af" },
  { id: "10", name: "Groceries", icon: ShoppingCart, color: "#6b7280" },
  { id: "11", name: "Utilities", icon: Zap, color: "#4b5563" },
  { id: "12", name: "Subscriptions", icon: CreditCard, color: "#6b7280" },
];

export default function HomePage() {
  const { user, logout } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [budgetAmount, setBudgetAmount] = useState("");
  const [formData, setFormData] = useState({
    amount: "",
    description: "",
    category: "Food",
    date: new Date().toISOString().split("T")[0],
  });

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

  async function fetchAPI(path, options = {}) {
    const token = localStorage.getItem("auth_token");
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: token ? `Bearer ${token}` : "",
        ...options.headers,
      },
      ...options,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err?.error || `${path} failed: ${res.status}`);
    }
    if (res.status === 204) return null;
    return res.json();
  }

  useEffect(() => {
    loadExpenses();
    loadBudget();
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [activeFilter, customStartDate, customEndDate]);

  async function loadExpenses() {
    try {
      setLoading(true);
      
      let params = new URLSearchParams();
      
      if (showCustomDate && customStartDate) {
        params.append("startDate", customStartDate);
      }
      if (showCustomDate && customEndDate) {
        params.append("endDate", customEndDate);
      } else if (activeFilter !== "all" && activeFilter !== "custom") {
        const range = getDateRange(activeFilter);
        if (range) {
          params.append("startDate", formatDateForAPI(range.start));
          params.append("endDate", formatDateForAPI(range.end));
        }
      }
      
      const queryString = params.toString();
      const url = `/api/expenses${queryString ? "?" + queryString : ""}`;
      
      const result = await fetchAPI(url);
      setExpenses(result.data || []);
    } catch (e) {
      setError(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }

  function loadBudget() {
    const savedBudget = localStorage.getItem("monthly_budget");
    if (savedBudget) {
      setBudgetAmount(savedBudget);
    }
  }

  function saveBudget(amount) {
    localStorage.setItem("monthly_budget", amount);
    setBudgetAmount(amount);
    setShowBudgetModal(false);
  }

  function openBudgetModal() {
    setBudgetAmount(localStorage.getItem("monthly_budget") || "");
    setShowBudgetModal(true);
  }

  function handleFilterChange(filterId) {
    setActiveFilter(filterId);
    if (filterId === "custom") {
      setShowCustomDate(true);
    } else {
      setShowCustomDate(false);
      setCustomStartDate("");
      setCustomEndDate("");
    }
  }

  function openAddForm() {
    setEditingId(null);
    setFormData({
      amount: "",
      description: "",
      category: DEFAULT_CATEGORIES[0]?.name || "Food",
      date: new Date().toISOString().split("T")[0],
    });
    setShowForm(true);
  }

  function openEditForm(expense) {
    setEditingId(expense.id);
    setFormData({
      amount: expense.amount?.toString() || "",
      description: expense.description || "",
      category: expense.category || DEFAULT_CATEGORIES[0]?.name || "Food",
      date: expense.date || new Date().toISOString().split("T")[0],
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      amount: "",
      description: "",
      category: DEFAULT_CATEGORIES[0]?.name || "Food",
      date: new Date().toISOString().split("T")[0],
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingId) {
        await fetchAPI(`/api/expenses/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
      } else {
        await fetchAPI("/api/expenses", {
          method: "POST",
          body: JSON.stringify(formData),
        });
      }
      closeForm();
      loadExpenses();
    } catch (e) {
      setError(String(e?.message || e));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    try {
      await fetchAPI(`/api/expenses/${id}`, { method: "DELETE" });
      loadExpenses();
    } catch (e) {
      setError(String(e?.message || e));
    }
  }

  async function handleLogout() {
    try {
      await fetchAPI("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout error:", err);
    }
    logout();
  }

  const total = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

  // Calculate current month's spending
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlySpending = expenses
    .filter(exp => {
      const expDate = new Date(exp.date);
      return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
    })
    .reduce((sum, exp) => sum + (exp.amount || 0), 0);

  const budget = parseFloat(budgetAmount) || 0;
  const budgetProgress = budget > 0 ? (monthlySpending / budget) * 100 : 0;
  const isOverBudget = budget > 0 && monthlySpending > budget;
  const isNearLimit = budget > 0 && budgetProgress >= 80 && !isOverBudget;
  const isCritical = budget > 0 && budgetProgress >= 95;

  function getBudgetStatus() {
    if (isOverBudget) return { class: "budget-over", message: `Over by ${formatCurrency(monthlySpending - budget)}` };
    if (isCritical) return { class: "budget-critical", message: `${formatCurrency(budget - monthlySpending)} left` };
    if (isNearLimit) return { class: "budget-warning", message: `${formatCurrency(budget - monthlySpending)} left` };
    if (budget > 0) return { class: "budget-normal", message: `${formatCurrency(budget - monthlySpending)} left` };
    return { class: "", message: "Set a budget" };
  }

  const budgetStatus = getBudgetStatus();

  // Calculate category totals for charts
  const categoryTotals = expenses.reduce((acc, exp) => {
    const existing = acc.find(item => item.category === exp.category);
    const catInfo = getCategoryInfo(exp.category);
    if (existing) {
      existing.amount += exp.amount || 0;
    } else {
      acc.push({
        category: exp.category,
        amount: exp.amount || 0,
        color: catInfo.color,
        icon: catInfo.icon,
      });
    }
    return acc;
  }, []).sort((a, b) => b.amount - a.amount);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const isCurrentYear = date.getFullYear() === now.getFullYear();
    
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${date.getDate()} ${monthNames[date.getMonth()]}${isCurrentYear ? "" : ` ${date.getFullYear()}`}`;
  };

  function getCategoryInfo(catName) {
    return DEFAULT_CATEGORIES.find((c) => c.name === catName) || { name: catName, icon: Package, color: "#9ca3af" };
  }

  function getDateRange(filterId) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (filterId) {
      case "today":
        return { start: today, end: today };
      case "thisWeek": {
        const start = new Date(today);
        start.setDate(today.getDate() - today.getDay());
        return { start, end: today };
      }
      case "thisMonth": {
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        return { start, end: today };
      }
      case "lastMonth": {
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0);
        return { start, end };
      }
      case "last30Days": {
        const start = new Date(today);
        start.setDate(today.getDate() - 30);
        return { start, end: today };
      }
      case "thisYear": {
        const start = new Date(now.getFullYear(), 0, 1);
        return { start, end: today };
      }
      default:
        return null;
    }
  }

  function formatDateForAPI(date) {
    return date.toISOString().split("T")[0];
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="header-left">
            <div className="app-title-wrapper">
              <Wallet className="app-icon" size={22} />
              <h1 className="app-title">Expense Tracker</h1>
            </div>
          </div>
          <div className="header-actions">
            <button
              className="btn btn-primary"
              onClick={openAddForm}
              disabled={showForm}
            >
              <Plus size={16} />
              Add
            </button>
            <button className="btn btn-ghost" onClick={handleLogout}>
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {/* Typographic Hero Section */}
        <div className="hero-section">
          <h1 className="hero-title">Track Your Spending</h1>
          <p className="hero-quote">"The habit of saving is itself an education." — T.T. Munger</p>
        </div>

        {/* Summary Card */}
        <div className="summary-section">
          <div className="summary-card">
            <span className="summary-label">Total</span>
            <span className="summary-value">{formatCurrency(total)}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">This Month</span>
            <span className="summary-value">{formatCurrency(monthlySpending)}</span>
          </div>
          {budget > 0 && (
            <div className={`summary-card budget-indicator ${budgetStatus.class}`}>
              <span className="summary-label">Budget</span>
              <span className="summary-value">{budgetStatus.message}</span>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button className="btn-ghost" onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* Spending Breakdown Chart */}
        {expenses.length > 0 && (
          <div className="chart-section">
            <div className="chart-card">
              <h2 className="chart-title">Categories</h2>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={categoryTotals}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      label={({ name, percent }) => `${name}`}
                      labelLine={false}
                    >
                      {categoryTotals.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{ borderRadius: 6, border: "1px solid #e5e7eb" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Date Filter */}
        <div className="filter-section">
          <div className="filter-tabs">
            <button className={`filter-tab ${activeFilter === "all" ? "active" : ""}`} onClick={() => handleFilterChange("all")}>All</button>
            <button className={`filter-tab ${activeFilter === "thisMonth" ? "active" : ""}`} onClick={() => handleFilterChange("thisMonth")}>Month</button>
            <button className={`filter-tab ${activeFilter === "lastMonth" ? "active" : ""}`} onClick={() => handleFilterChange("lastMonth")}>Last Month</button>
            <button className={`filter-tab ${activeFilter === "thisYear" ? "active" : ""}`} onClick={() => handleFilterChange("thisYear")}>Year</button>
            <button className={`filter-tab ${activeFilter === "custom" ? "active" : ""}`} onClick={() => handleFilterChange("custom")}>Custom</button>
          </div>
          
          {showCustomDate && (
            <div className="custom-date-range">
              <input type="date" className="form-input" value={customStartDate} onChange={(e) => setCustomStartDate(e.target.value)} />
              <span className="date-separator">—</span>
              <input type="date" className="form-input" value={customEndDate} onChange={(e) => setCustomEndDate(e.target.value)} />
            </div>
          )}
        </div>

        {/* Add/Edit Expense Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              className="form-card"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <div className="form-header">
                <h2 className="form-title">{editingId ? "Edit" : "Add"}</h2>
                <button className="btn btn-ghost" onClick={closeForm}>
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <input type="number" step="0.01" min="0" className="form-input" placeholder="Amount" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required autoFocus />
                  </div>
                  <div className="form-group">
                    <select className="form-input" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                      {DEFAULT_CATEGORIES.map((cat) => {
                        const IconComponent = cat.icon;
                        return (
                          <option key={cat.id} value={cat.name}>
                            {cat.name}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div className="form-group">
                    <input type="date" className="form-input" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <input type="text" className="form-input" placeholder="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="button" className="btn btn-ghost" onClick={closeForm}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? "..." : editingId ? "Update" : "Save"}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expenses List */}
        <div className="expenses-section">
          <div className="expenses-horizontal-scroll">
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
              </div>
            ) : expenses.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </div>
                <h3 className="empty-state-title">No expenses yet</h3>
                <p className="empty-state-text">Start tracking by adding your first expense</p>
                <button className="btn btn-primary" onClick={openAddForm}>
                  <Plus size={16} />
                  Add Expense
                </button>
              </div>
            ) : (
              <div className="expenses-list">
                {expenses.map((expense, index) => {
                  const category = getCategoryInfo(expense.category);
                  const IconComponent = category.icon;
                  return (
                    <motion.div
                      key={expense.id}
                      className="expense-card"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <div className="expense-category-wrapper">
                        <div className="expense-category-icon" style={{ backgroundColor: category.color + "20", color: category.color }}>
                          <IconComponent size={18} />
                        </div>
                      </div>
                      <div className="expense-details">
                        <div className="expense-description">{expense.description}</div>
                        <div className="expense-meta">
                          <span className="expense-category">{category.name}</span>
                          <span className="expense-dot">·</span>
                          <span className="expense-date">{formatDate(expense.date)}</span>
                        </div>
                      </div>
                      <div className="expense-right">
                        <span className="expense-amount">{formatCurrency(expense.amount)}</span>
                        <div className="expense-actions">
                          <motion.button
                            className="btn btn-ghost expense-btn"
                            onClick={() => openEditForm(expense)}
                            title="Edit"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <Edit2 size={14} />
                          </motion.button>
                          <motion.button
                            className="btn btn-ghost expense-btn"
                            onClick={() => handleDelete(expense.id)}
                            title="Delete"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <Trash2 size={14} />
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Budget Modal */}
      <AnimatePresence>
        {showBudgetModal && (
          <motion.div
            className="modal-overlay"
            onClick={() => setShowBudgetModal(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <motion.div
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="modal-header">
                <h2 className="modal-title">Budget</h2>
                <button className="btn btn-ghost" onClick={() => setShowBudgetModal(false)}>
                  <X size={18} />
                </button>
              </div>
              <div className="modal-body">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input"
                  placeholder="Monthly budget"
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="modal-footer">
                <button className="btn btn-ghost" onClick={() => setShowBudgetModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={() => saveBudget(budgetAmount)}>
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
